export enum Gender {
  Male = 'Male',
  Female = 'Female',
}

export enum Role {
  Client = 'Client',
  Trainer = 'Trainer',
  FitnessGuru = 'FitnessGuru',
}

export enum Unit {
  Metric = 'Metric',
  Imperial = 'Imperial',
}

export enum WorkoutPlace {
  Home = 'Home',
  Gym = 'Gym',
}

export enum ActivityLevel {
  Sedentary = 'Sedentary',
  Light = 'Light',
  Moderate = 'Moderate',
  Active = 'Active',
}

export enum ActivityLevelIndex {
  Sedentary = 1.2,
  Light = 1.375,
  Moderate = 1.55,
  Active = 1.725,
}

export enum Goal {
  WeightGain = 'WeightGain',
  FatLoss = 'FatLoss',
  Maintenance = 'Maintenance',
  LeanGaining = 'LeanGaining',
  WeightLoss = 'WeightLoss',
}

export enum ExpertiseLevel {
  Beginner = 'Beginner',
  Intermediate = 'Intermediate',
  Advanced = 'Advanced',
}

export enum WorkoutType {
  SelfCreated = 'SelfCreated',
  TrainerCreated = 'TrainerCreated',
  FitnessGuruCreated = 'FitnessGuruCreated',
  Default = 'Default',
}

export enum TrainingFor {
  Men = 'Men',
  Women = 'Women',
  MenAndWomen = 'MenAndWomen',
}

export enum MealPlanType {
  SelfCreated = 'SelfCreated',
  TrainerCreated = 'TrainerCreated',
  FitnessGuruCreated = 'FitnessGuruCreated',
}

export enum MealItemUnit {
  Item = 'Item',
  Gram = 'Gram',
}

export enum SubscriptionStatus {
  PaymentPending = 'PaymentPending',
  PaymentFailed = 'PaymentFailed',
  Active = 'Active',
  Expired = 'Expired',
}

export enum WorkoutExerciseType {
  Superset = 'Superset',
  Dropset = 'Dropset',
  Normalset = 'Normalset',
}

export enum Cardiovascular {
  Poor = 'Poor',
  Fair = 'Fair',
  Good = 'Good',
  Excellent = 'Excellent',
}

export enum TrainerRequestStatus {
  Pending = 'Pending',
  Approved = 'Approved',
}

export enum TrainerRequestType {
  FitnessGuru = 'FitnessGuru',
  Trainer = 'Trainer',
}

export enum ScheduleRequestType {
  Workout = 'Workout',
  Meal = 'Meal',
}
