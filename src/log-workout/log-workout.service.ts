import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { CreateLogSetDto } from './dto/create-log-set.dto';
import { InjectModel } from '@nestjs/mongoose';
import { LogWorkout, LogWorkoutDocument } from './entities/log-workout.entity';
import { Model } from 'mongoose';
import { WorkoutService } from '../workout/workout.service';
import { Unit } from '../../lib/common/enum';

@Injectable()
export class LogWorkoutService {
  private readonly logger = new Logger(LogWorkoutService.name);

  constructor(
    @InjectModel(LogWorkout.name)
    private logWorkoutModel: Model<LogWorkoutDocument>,
    private readonly workoutService: WorkoutService,
  ) {
  }

  async logSet(clientId: string, createLogSetDto: CreateLogSetDto) {
    try {

      const { workoutId, exerciseId, exerciseDay, logSets } = createLogSetDto;

      const workout = await this.workoutService.getWorkoutByIdAndClientId(workoutId, clientId);

      const existingWorkoutExerciseDay = workout.exerciseDays.find((workoutExerciseDay) => workoutExerciseDay.day === exerciseDay);

      if (!existingWorkoutExerciseDay) {
        return Promise.reject(new BadRequestException('Invalid exercise day!'));
      }

      const existingWorkoutExercise = existingWorkoutExerciseDay.exercises.find((workoutExercise) => workoutExercise.exercise.toString() === exerciseId);

      if (!existingWorkoutExercise) {
        return Promise.reject(new BadRequestException('Invalid exercise!'));
      }

      const today = new Date();

      const year = today.getUTCFullYear();
      const month = String(today.getUTCMonth() + 1).padStart(2, '0');
      const day = String(today.getUTCDate()).padStart(2, '0');

      const logDate = `${year}-${month}-${day}T00:00:00.000+00:00`;

      let logWorkout = await this.logWorkoutModel.findOne({ clientId, workoutId, logDate, exerciseDay }).exec();

      if (!logWorkout) {
        logWorkout = new this.logWorkoutModel({
          clientId,
          workoutId,
          logDate,
          exerciseDay,
          logExercises: [{ exerciseId, logSets }],
        });
      } else {

        const existingExercise = logWorkout.logExercises.find(
          (logExercise) => logExercise.exerciseId.toString() === exerciseId,
        );

        if (existingExercise) {
          // @ts-ignore
          existingExercise.logSets = logSets;
        } else {
          // @ts-ignore
          logWorkout.logExercises.push({ exerciseId, logSets });
        }

      }

      return await logWorkout.save();

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getLogHistoryByWorkoutIdAndDayAndExerciseId(clientId: string, exerciseId: string, workoutId?: string, exerciseDay?: number) {
    try {

      if (!exerciseId) {
        return Promise.reject(new BadRequestException('Please pass exerciseId.'));
      }

      if (exerciseDay && !workoutId) {
        return Promise.reject(new BadRequestException('An exerciseDay cannot exist without a workoutId.'));
      }

      const query = {
        clientId,
      };

      if (workoutId) {
        query['workoutId'] = workoutId;
      }

      if (exerciseDay) {
        query['exerciseDay'] = exerciseDay;
      }

      const logs = await this.logWorkoutModel.find(query).sort({ logDate: -1 }).exec();

      const history = [];

      for (const log of logs) {

        const existingExercise = log.logExercises.find(
          (logExercise) => logExercise.exerciseId.toString() === exerciseId,
        );

        if (existingExercise) {

          const historyItem = {
            logDate: log.logDate,
            logSets: existingExercise.logSets,
          };

          history.push(historyItem);

        }

      }

      return history;

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getLastWeekLogsByWorkoutIdAndDay(clientId: string, workoutId?: string, exerciseDay?: number) {
    try {

      const today = new Date();
      const dayOfWeek = today.getUTCDay();

      const startOfWeek = new Date(today);
      const endOfWeek = new Date(today);

      if (dayOfWeek === 0) {
        startOfWeek.setUTCDate(today.getUTCDate() - 13);
        endOfWeek.setUTCDate(today.getUTCDate() - 7);
      } else {
        startOfWeek.setUTCDate(today.getUTCDate() - dayOfWeek - 6);
        endOfWeek.setUTCDate(today.getUTCDate() - dayOfWeek);
      }

      startOfWeek.setUTCHours(0, 0, 0, 0);
      endOfWeek.setUTCHours(23, 59, 59, 999);

      const query = {
        clientId,
        logDate: {
          $gte: startOfWeek,
          $lte: endOfWeek,
        },
      };

      if (workoutId) {
        query['workoutId'] = workoutId;
      }

      if (exerciseDay) {
        query['exerciseDay'] = exerciseDay;
      }

      return await this.logWorkoutModel.find(query).sort({ logDate: -1 }).exec();

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }


  async getCurrentWeekLogsByWorkoutIdAndDay(clientId: string, workoutId?: string, exerciseDay?: number) {
    try {

      const today = new Date();
      const dayOfWeek = today.getUTCDay();

      const startOfWeek = new Date(today);
      const endOfWeek = new Date(today);

      if (dayOfWeek === 0) {
        startOfWeek.setUTCDate(today.getUTCDate() - 6);
      } else {
        startOfWeek.setUTCDate(today.getUTCDate() - dayOfWeek + 1);
      }

      endOfWeek.setUTCDate(startOfWeek.getUTCDate() + 6);

      startOfWeek.setUTCHours(0, 0, 0, 0);
      endOfWeek.setUTCHours(23, 59, 59, 999);

      const query = {
        clientId,
        logDate: {
          $gte: startOfWeek,
          $lte: endOfWeek,
        },
      };

      if (workoutId) {
        query['workoutId'] = workoutId;
      }

      if (exerciseDay) {
        query['exerciseDay'] = exerciseDay;
      }

      return await this.logWorkoutModel.find(query).sort({ logDate: -1 }).exec();

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async calculateAnalyticsForSingleExercise(exerciseId: string, logs: LogWorkout[]) {
    try {

      const calculation = {
        totalSets: 0,
        totalReps: 0,
        totalWeightFromKg: 0,
        kgPerRep: 0,
      };

      for (const log of logs) {

        const existingExercise = log.logExercises.find(
          (logExercise) => logExercise.exerciseId.toString() === exerciseId,
        );

        if (existingExercise) {

          calculation.totalSets = calculation.totalSets + existingExercise.logSets.length;

          for (const logSet of existingExercise.logSets) {
            calculation.totalReps = calculation.totalReps + logSet.totalReps;

            if (logSet.unit === Unit.Imperial) {
              calculation.totalWeightFromKg = calculation.totalWeightFromKg + (logSet.totalReps * logSet.totalWeight * 0.453592);
            } else {
              calculation.totalWeightFromKg = calculation.totalWeightFromKg + (logSet.totalReps * logSet.totalWeight);
            }
          }

        }

      }

      calculation.kgPerRep = calculation.totalWeightFromKg / calculation.totalReps;

      return calculation;

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getLastWeekAnalyticsByWorkoutIdAndDayAndExerciseId(clientId: string, exerciseId: string, workoutId?: string, exerciseDay?: number) {
    try {

      if (!exerciseId) {
        return Promise.reject(new BadRequestException('Please pass exerciseId.'));
      }

      if (exerciseDay && !workoutId) {
        return Promise.reject(new BadRequestException('An exerciseDay cannot exist without a workoutId.'));
      }

      const lastWeekLogs = await this.getLastWeekLogsByWorkoutIdAndDay(clientId, workoutId, exerciseDay);
      const currentWeekLogs = await this.getCurrentWeekLogsByWorkoutIdAndDay(clientId, workoutId, exerciseDay);

      const lastWeekCalculation = await this.calculateAnalyticsForSingleExercise(exerciseId, lastWeekLogs);
      const currentWeekCalculation = await this.calculateAnalyticsForSingleExercise(exerciseId, currentWeekLogs);

      return {
        sets: currentWeekCalculation.totalSets,
        setsIncrement: currentWeekCalculation.totalSets - lastWeekCalculation.totalSets,
        reps: currentWeekCalculation.totalReps,
        repsIncrement: currentWeekCalculation.totalReps - lastWeekCalculation.totalReps,
        weight: currentWeekCalculation.totalWeightFromKg,
        weightIncrement: currentWeekCalculation.totalWeightFromKg - lastWeekCalculation.totalWeightFromKg,
        kgPerRep: currentWeekCalculation.kgPerRep,
        kgPerRepIncrement: currentWeekCalculation.kgPerRep - lastWeekCalculation.kgPerRep,
      };

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }
}
