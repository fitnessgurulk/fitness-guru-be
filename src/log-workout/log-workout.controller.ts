import {
  Controller,
  Post,
  Body,
  Req,
  Res,
  SetMetadata,
  UseGuards,
  HttpStatus,
  Get,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { LogWorkoutService } from './log-workout.service';
import { CreateLogSetDto } from './dto/create-log-set.dto';
import { ApiBearerAuth, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UserRequest } from '../../lib/requests/user.request';
import { LogWorkout } from './entities/log-workout.entity';
import { Role } from '../../lib/common/enum';
import { AuthGuard } from '../../lib/middlewares/auth.guard';
import { RoleAuthGuard } from '../../lib/middlewares/role-auth.guard';
import { SuccessResponse } from '../../lib/responses/success.response';
import { ErrorResponse } from '../../lib/responses/error.response';
import {
  GetLogWorkoutHistoryByWorkoutDayExerciseResponseDto,
} from './responses/get-log-workout-history-by-workout-day-exercise.response.dto';
import {
  GetLastWeekLogAnalyticsByWorkoutDayExerciseResponseDto,
} from './responses/get-last-week-log-analytics-by-workout-day-exercise.response.dto';

@ApiTags('Log Workout')
@ApiBearerAuth()
@Controller('log-workout')
export class LogWorkoutController {
  constructor(private readonly logWorkoutService: LogWorkoutService) {
  }

  @Post('/')
  @ApiResponse({ status: 201, type: LogWorkout })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async logSet(
    @Req() req: UserRequest,
    @Body() createLogSetDto: CreateLogSetDto,
    @Res() res: Response,
  ) {
    try {
      const clientId = req.user._id;

      const result = await this.logWorkoutService.logSet(
        clientId,
        createLogSetDto,
      );

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.CREATED,
        result,
        'Log set created successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/log-history-by-workout-day-exercise')
  @ApiResponse({ status: 200, type: GetLogWorkoutHistoryByWorkoutDayExerciseResponseDto })
  @SetMetadata('roles', [Role.Client])
  @ApiQuery({ name: 'workoutId', required: false, type: String })
  @ApiQuery({ name: 'exerciseDay', required: false, type: Number })
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getLogHistoryByWorkoutIdAndDayAndExerciseId(
    @Req() req: UserRequest,
    @Res() res: Response,
    @Query('exerciseId') exerciseId: string,
    @Query('workoutId') workoutId?: string,
    @Query('exerciseDay', new ParseIntPipe({ optional: true })) exerciseDay?: number,
  ) {
    try {

      const clientId = req.user._id;

      const result = await this.logWorkoutService.getLogHistoryByWorkoutIdAndDayAndExerciseId(
        clientId,
        exerciseId,
        workoutId,
        exerciseDay,
      );

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Log history data for single exercise retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/last-week-analytics-by-workout-day-exercise')
  @ApiResponse({ status: 200, type: GetLastWeekLogAnalyticsByWorkoutDayExerciseResponseDto })
  @SetMetadata('roles', [Role.Client])
  @ApiQuery({ name: 'workoutId', required: false, type: String })
  @ApiQuery({ name: 'exerciseDay', required: false, type: Number })
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getLastWeekAnalyticsByWorkoutIdAndDayAndExerciseId(
    @Req() req: UserRequest,
    @Res() res: Response,
    @Query('exerciseId') exerciseId: string,
    @Query('workoutId') workoutId?: string,
    @Query('exerciseDay', new ParseIntPipe({ optional: true })) exerciseDay?: number,
  ) {
    try {
      const clientId = req.user._id;

      const result = await this.logWorkoutService.getLastWeekAnalyticsByWorkoutIdAndDayAndExerciseId(
        clientId,
        exerciseId,
        workoutId,
        exerciseDay,
      );

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Last week analytics data for single exercise retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

}
