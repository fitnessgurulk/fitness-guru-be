import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs';
import *  as pdf from 'html-pdf';
import * as Handlebars from 'handlebars';
import * as path from 'path';
import { AWSS3Service } from '../aws-s3-service/aws-s3-service';

@Injectable()
export class PdfService {

  private readonly logger = new Logger(PdfService.name);

  constructor(
    private readonly awsS3Service: AWSS3Service,
  ) {
  }

  async generatePDF(htmlContent: string, fileName: string): Promise<{ pdfPath: string, pdfName: string }> {
    return await new Promise((resolve, reject) => {

      try {
        const outputPath = `temporary/${fileName}`;

        pdf.create(htmlContent).toFile(outputPath, (err: any, res: any) => {
          if (err) {
            reject(err);
          }
          this.logger.log(`PDF generated successfully. File path : ${res.filename}`);
          resolve({ pdfPath: res.filename, pdfName: fileName });
        });

      } catch (e) {
        this.logger.error(e);
        reject(e);
      }

    });
  }

  async generateClientProfilePdfAndUploadToS3(data: any) {
    try {

      const rootPath = process.cwd();

      const templatePath = path.join(rootPath, '/lib/templates/client-profile.html');
      const html = fs.readFileSync(templatePath, 'utf8');
      const template = Handlebars.compile(html);
      const htmlContent = template({
        fullName: data.fullName,
        occupation: data.occupation,
        age: data.age,
        weight: data.weight,
        height: data.height,
        workoutPlace: data.workoutPlace,
        homeEquipments: data.homeEquipments,
        isAnyFoodAllergies: data.isAnyFoodAllergies,
        foodAllergies: data.foodAllergies,
        isAnyInjuries: data.isAnyInjuries,
        injuries: data.injuries,
        activityLevel: data.activityLevel,
        goal: data.goal,
        weeklyMealBudget: data.weeklyMealBudget,
        isUseAnySupplements: data.isUseAnySupplements,
        supplements: data.supplements,
      });

      const timestamp = new Date().getTime();
      const fileName = `client-profile-${timestamp}.pdf`;

      const { pdfPath, pdfName } = await this.generatePDF(htmlContent, fileName);

      const pdfBuffer = fs.readFileSync(pdfPath);

      const fileKey = `client-profiles/${pdfName}`;
      const fileUrl = await this.awsS3Service.uploadFileWithSignedUrl(pdfBuffer, fileKey, 'application/pdf');

      fs.unlinkSync(pdfPath);

      return { fileUrl, fileKey };

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async generateClientMealPlanPdfAndUploadToS3(data: any) {
    try {

      const rootPath = process.cwd();

      const templatePath = path.join(rootPath, '/lib/templates/client-meal-plan.html');
      const html = fs.readFileSync(templatePath, 'utf8');
      const template = Handlebars.compile(html);
      const htmlContent = template({
        type: data.type,
        breakfast: data.breakfast,
        lunch: data.lunch,
        dinner: data.dinner,
        snack: data.snack,
      });

      const timestamp = new Date().getTime();
      const fileName = `client-meal-plan-${timestamp}.pdf`;

      const { pdfPath, pdfName } = await this.generatePDF(htmlContent, fileName);

      const pdfBuffer = fs.readFileSync(pdfPath);

      const fileKey = `client-meal-plans/${pdfName}`;
      const fileUrl = await this.awsS3Service.uploadFileWithSignedUrl(pdfBuffer, fileKey, 'application/pdf');

      fs.unlinkSync(pdfPath);

      return { fileUrl, fileKey };

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async generateClientWorkoutPdfAndUploadToS3(data: any) {
    try {

      const rootPath = process.cwd();

      const templatePath = path.join(rootPath, '/lib/templates/client-workout.html');
      const html = fs.readFileSync(templatePath, 'utf8');
      const template = Handlebars.compile(html);
      const htmlContent = template({
        type: data.type,
        exerciseDays: data.exerciseDays,
      });

      const timestamp = new Date().getTime();
      const fileName = `client-workout-${timestamp}.pdf`;

      const { pdfPath, pdfName } = await this.generatePDF(htmlContent, fileName);

      const pdfBuffer = fs.readFileSync(pdfPath);

      const fileKey = `client-workouts/${pdfName}`;
      const fileUrl = await this.awsS3Service.uploadFileWithSignedUrl(pdfBuffer, fileKey, 'application/pdf');

      fs.unlinkSync(pdfPath);

      return { fileUrl, fileKey };

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }
}
