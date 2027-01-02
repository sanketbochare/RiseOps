import {
  getAllServices,
  createService,
  updateService,
} from "../services/serviceRegistryService.js";

export const listServices = async (req, res) => {
  const services = await getAllServices();
  res.status(200).json({
    success: true,
    message: "Services fetched successfully",
    data: { services },
  });
};

export const addService = async (req, res) => {
  const service = await createService(req.validatedBody);
  res.status(201).json({
    success: true,
    message: `Service "${service.name}" registered`,
    data: { service },
  });
};

export const editService = async (req, res) => {
  const service = await updateService(req.params.id, req.validatedBody);
  res.status(200).json({
    success: true,
    message: `Service "${service.name}" updated`,
    data: { service },
  });
};