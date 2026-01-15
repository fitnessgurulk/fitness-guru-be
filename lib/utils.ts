import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { ActivityLevel, ActivityLevelIndex, Gender, Unit } from './common/enum';

@Injectable()
export class Utils {
  private readonly logger = new Logger(Utils.name);

  constructor() {
  }

  async hash(data: string) {
    try {
      return await bcrypt.hash(data, 10);
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async hashCheck(data: string, hashedData: string) {
    try {
      return await bcrypt.compare(
        data,
        hashedData,
      );
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getBMRValue(gender: Gender, weight: number, height: number, age: number, unit: Unit) {
    try {

      if (unit === Unit.Metric) {
        weight = weight * 2.20462;
        height = height * 0.393701;
      }

      if (gender == Gender.Male) {
        return (weight * 6.23) + (height * 12.7) - (age * 6.8) + 66;
      } else if (gender == Gender.Female) {
        return (weight * 4.3) + (height * 4.7) - (age * 4.7) + 655;
      } else {
        return Promise.reject(new BadRequestException('Invalid gender type!'));
      }

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getDCIValue(activityLevel: ActivityLevel, bmr: number) {
    try {

      return bmr * ActivityLevelIndex[activityLevel];

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

}
