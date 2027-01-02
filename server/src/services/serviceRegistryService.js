import Service from "../models/Service.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";

export const getAllServices = async () => {
  return Service.find()
    .populate("primaryEngineer", "name email role")
    .populate("backupEngineer", "name email role")
    .sort({ name: 1 });
};

export const createService = async ({ name, description, primaryEngineer, backupEngineer }) => {
  const existing = await Service.findOne({ name: new RegExp(`^${name}$`, "i") });
  if (existing) {
    throw new AppError(`Service "${name}" already exists`, 409);
  }

  const primary = await User.findById(primaryEngineer);
  if (!primary) throw new AppError("Primary engineer not found", 404);

  let backupId = undefined;
  if (backupEngineer) {
    const backup = await User.findById(backupEngineer);
    if (!backup) throw new AppError("Backup engineer not found", 404);
    backupId = backup._id;
  }

  const service = await Service.create({
    name,
    description,
    primaryEngineer: primary._id,
    backupEngineer: backupId,
    status: "Healthy",
  });

  return Service.findById(service._id)
    .populate("primaryEngineer", "name email role")
    .populate("backupEngineer", "name email role");
};

export const updateService = async (serviceId, updates) => {
  const service = await Service.findById(serviceId);
  if (!service) throw new AppError("Service not found", 404);

  if (updates.description !== undefined) service.description = updates.description;
  if (updates.status !== undefined) service.status = updates.status;
  if (updates.primaryEngineer) service.primaryEngineer = updates.primaryEngineer;
  if (updates.backupEngineer !== undefined) {
    service.backupEngineer = updates.backupEngineer || undefined;
  }

  await service.save();

  return Service.findById(service._id)
    .populate("primaryEngineer", "name email role")
    .populate("backupEngineer", "name email role");
};