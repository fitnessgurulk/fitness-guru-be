import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { Model } from 'mongoose';
import { Workout, WorkoutDocument } from './entities/workout.entity';
import { Exercise, ExerciseDocument } from './entities/exercise.entity';
import { DefaultWorkout, DefaultWorkoutDocument } from './entities/default-workout.entity';
import { Role, WorkoutType } from '../../lib/common/enum';
import { CreateWorkoutBaseDto } from './dto/create-workout-base.dto';
import { UpdateWorkoutDto } from './dto/update-workout.dto';
import { PdfService } from '../../lib/services/pdf-service/pdf.service';
import { ExternalClientWorkout, ExternalClientWorkoutDocument } from './entities/external-client-workout.entity';
import { ExternalClientService } from '../external-client/external-client.service';
import { NotificationService } from '../notification/notification.service';

@Injectable()
export class WorkoutService {
  private readonly logger = new Logger(WorkoutService.name);

  constructor(
    @InjectModel(Workout.name)
    private workoutModel: Model<WorkoutDocument>,
    @InjectModel(ExternalClientWorkout.name)
    private externalClientWorkoutModel: Model<ExternalClientWorkoutDocument>,
    @InjectModel(Exercise.name)
    private exerciseModel: Model<ExerciseDocument>,
    @InjectModel(DefaultWorkout.name)
    private defaultWorkoutModel: Model<DefaultWorkoutDocument>,
    private readonly pdfService: PdfService,
    private readonly externalClientService: ExternalClientService,
    private readonly notificationService: NotificationService,
  ) {
  }

  async checkExercises(createWorkoutBaseDto: CreateWorkoutBaseDto) {
    for (const exerciseDay of createWorkoutBaseDto.exerciseDays) {
      for (const exerciseDayExercise of exerciseDay.exercises) {
        const result = await this.exerciseModel.findOne(
          {
            _id: exerciseDayExercise.exercise,
          },
        );
        if (!result) {
          return Promise.reject(new NotFoundException(`Exercise not found : ${exerciseDayExercise.exercise}`));
        }
      }
    }
  }

  async create(clientId: string, createWorkoutBaseDto: CreateWorkoutBaseDto, type: WorkoutType, trainerId?: string, trainerRole?: Role) {
    try {

      if (trainerRole && ![Role.Trainer, Role.FitnessGuru].includes(trainerRole)) {
        return Promise.reject(new ForbiddenException('Invalid trainer role!!!'));
      }

      const workout = await this.getWorkoutByClientIdAndType(clientId, type, trainerId);
      if (workout) {
        return Promise.reject(new BadRequestException('Workout type is already available!!!'));
      }

      await this.checkExercises(createWorkoutBaseDto);

      const newWorkout = {
        ...createWorkoutBaseDto,
        clientId: new mongoose.Types.ObjectId(clientId),
        type,
      };

      if (trainerId) {
        newWorkout['createdBy'] = trainerId;
      }

      const createdWorkout = new this.workoutModel(newWorkout);

      const saved = await createdWorkout.save();

      if (trainerId) {
        try {
          await this.notificationService.sendNotificationToUser({
            userId: String(clientId).trim(),
            title: 'New Workout Assigned',
            body: 'You have been assigned a new workout plan. Check it out!',
            data: {
              type: 'workout_created',
              workoutId: saved._id?.toString() ?? '',
            },
          });
        } catch (err: any) {
          this.logger.warn(
            `Failed to send notification for workout creation: ${err?.message ?? err}`,
          );
        }
      }

      return saved;

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async update(workoutId: string, updateWorkoutDto: UpdateWorkoutDto, clientId: string, trainerId?: string, type?: WorkoutType) {
    try {

      const query = {
        _id: workoutId,
        clientId,
      };

      if (trainerId) {
        query['createdBy'] = trainerId;
        query['type'] = type;
      } else {
        query['type'] = { '$in': [WorkoutType.Default, WorkoutType.SelfCreated] };
      }

      const result = await this.workoutModel.findOneAndUpdate(
        query,
        {
          $set: updateWorkoutDto,
        },
        {
          new: true,
        },
      );

      if (!result) {
        return Promise.reject(new BadRequestException('Workout not found!!!'));
      }

      if (trainerId) {
        try {
          await this.notificationService.sendNotificationToUser({
            userId: String(clientId).trim(),
            title: 'Workout Updated',
            body: 'Your workout plan has been updated by your trainer. Check it out!',
            data: {
              type: 'workout_updated',
              workoutId,
            },
          });
        } catch (err: any) {
          this.logger.warn(
            `Failed to send notification for workout update: ${err?.message ?? err}`,
          );
        }
      }

      return result;

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getWorkoutByClientIdAndType(clientId: string, type: WorkoutType, trainerId?: string) {
    try {

      const query = {
        clientId,
        type,
      };

      if (trainerId) {
        query['createdBy'] = trainerId;
      }

      return await this.workoutModel.findOne(query).exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getWorkoutByIdAndClientId(id: string, clientId: string) {
    try {

      const query = {
        _id: id,
        clientId,
      };

      const workout = await this.workoutModel.findOne(query).exec();

      if (!workout) {
        return Promise.reject(new NotFoundException('Workout not found!!!'));
      }

      return workout;

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getAllWorkouts(clientId: string) {
    try {
      return await this.workoutModel.find({ clientId })
        .populate('exerciseDays.exercises.exercise')
        .exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getClientWorkoutByTrainer(clientId: string, trainerId: string, trainerRole: Role) {
    try {

      if (trainerRole && ![Role.Trainer, Role.FitnessGuru].includes(trainerRole)) {
        return Promise.reject(new ForbiddenException('Invalid Trainer Role!!!'));
      }

      const query = {
        clientId,
        createdBy: trainerId,
      };

      if (trainerRole === Role.Trainer) {
        query['type'] = WorkoutType.TrainerCreated;
      }
      if (trainerRole === Role.FitnessGuru) {
        query['type'] = WorkoutType.FitnessGuruCreated;
      }

      return await this.workoutModel.findOne(query).populate('exerciseDays.exercises.exercise').exec();

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getAllExercises() {
    try {
      return await this.exerciseModel.find().exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getExerciseById(id: string) {
    try {
      return await this.exerciseModel.findOne({ _id: id }).exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getAllDefaultWorkouts() {
    try {
      return await this.defaultWorkoutModel.find().populate({
        path: 'exerciseDays.exercises.exercise',
        model: 'Exercise',
      }).exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getWorkoutByTrainerIdAndWorkoutIdAndClientId(
    trainerId: string,
    trainerRole: Role,
    workoutId: string,
    clientId: string,
  ) {
    try {

      if (trainerRole && ![Role.Trainer, Role.FitnessGuru].includes(trainerRole)) {
        return Promise.reject(new ForbiddenException('Invalid Trainer Role!!!'));
      }

      const query = {
        _id: workoutId,
        clientId,
        createdBy: trainerId,
      };

      if (trainerRole === Role.Trainer) {
        query['type'] = WorkoutType.TrainerCreated;
      }
      if (trainerRole === Role.FitnessGuru) {
        query['type'] = WorkoutType.FitnessGuruCreated;
      }

      const workout = await this.workoutModel.findOne(query).exec();

      if (!workout) {
        return Promise.reject(new BadRequestException('Workout not found!!!'));
      }

      return workout;

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async downloadClientWorkout(
    trainerId: string,
    trainerRole: Role,
    workoutId: string,
    clientId: string,
  ) {
    try {

      const workout = await this.getWorkoutByTrainerIdAndWorkoutIdAndClientId(trainerId, trainerRole, workoutId, clientId);

      const data = {
        type: workout.type,
        exerciseDays: [],
      };

      for (const day of workout.exerciseDays) {
        const dataDay = {
          day: day.day,
          exercises: [],
        };
        for (const exercise of day.exercises) {
          const exerciseData = await this.getExerciseById(exercise.exercise);
          const dayExercise = {
            exercise: exerciseData.name,
            sets: exercise.sets,
            reps: exercise.reps,
            rest: exercise.rest,
          };
          dataDay.exercises.push(dayExercise);
        }
        data.exerciseDays.push(dataDay);
      }

      return await this.pdfService.generateClientWorkoutPdfAndUploadToS3(data);

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async createByTrainerForExternalClients(externalClientId: string, createWorkoutBaseDto: CreateWorkoutBaseDto, createdBy: string) {
    try {

      const client = await this.externalClientService.getExternalClientByIdAndTrainerId(externalClientId, createdBy);

      if (!client) {
        return Promise.reject(new NotFoundException('External client not found!'));
      }

      const workout = await this.externalClientWorkoutModel.findOne({ externalClientId }).exec();

      if (workout) {
        return Promise.reject(new ConflictException('Workout is already available!!!'));
      }

      await this.checkExercises(createWorkoutBaseDto);

      const newWorkout = {
        ...createWorkoutBaseDto,
        externalClientId,
        createdBy,
      };

      const createdWorkout = new this.externalClientWorkoutModel(newWorkout);

      const savedWorkout = await createdWorkout.save();

      return await this.externalClientWorkoutModel
        .findById(savedWorkout._id)
        .populate('exerciseDays.exercises.exercise')
        .populate('externalClientId')
        .populate('createdBy')
        .exec();

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async updateByTrainerForExternalClients(externalClientId: string, createWorkoutBaseDto: CreateWorkoutBaseDto, createdBy: string) {
    try {

      const client = await this.externalClientService.getExternalClientByIdAndTrainerId(externalClientId, createdBy);

      if (!client) {
        return Promise.reject(new NotFoundException('External client not found!'));
      }

      const workout = await this.externalClientWorkoutModel.findOne({ externalClientId, createdBy }).exec();

      if (!workout) {
        return Promise.reject(new ConflictException('Workout not found!!!'));
      }

      await this.checkExercises(createWorkoutBaseDto);

      return await this.externalClientWorkoutModel
        .findOneAndUpdate(
          { externalClientId, createdBy },
          { $set: createWorkoutBaseDto, updatedAt: new Date() },
          { new: true },
        )
        .populate('exerciseDays.exercises.exercise')
        .populate('externalClientId')
        .populate('createdBy')
        .exec();

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getByTrainerForExternalClient(externalClientId: string) {
    try {
      const client = await this.externalClientService.getExternalClient(externalClientId);

      if (!client) {
        return Promise.reject(new NotFoundException('External client not found!'));
      }

      const workout = await this.externalClientWorkoutModel.findOne({ externalClientId })
        .populate('exerciseDays.exercises.exercise')
        .populate('externalClientId')
        .populate('createdBy')
        .exec();

      if (!workout) {
        return Promise.reject(new NotFoundException('Workout not found for the specified client!'));
      }

      return workout;
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }
}
