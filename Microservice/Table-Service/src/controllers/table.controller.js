// src/controllers/table.controller.js
const tableService = require('../services/table.service');

const checkAvailability = async (req, res, next) => {
  try {
    const { date, time, numberOfPeople } = req.body;
    
    if (!date || !time || !numberOfPeople) {
      return res.status(400).json({
        success: false,
        error: 'date, time et numberOfPeople sont requis'
      });
    }
    
    const availability = await tableService.checkAvailability(date, time, numberOfPeople);
    
    res.json({
      success: true,
      ...availability
    });
  } catch (error) {
    next(error);
  }
};

const reserveTable = async (req, res, next) => {
  try {
    const { tableId } = req.params;
    const { reservationId, date, time } = req.body;
    
    if (!reservationId || !date || !time) {
      return res.status(400).json({
        success: false,
        error: 'reservationId, date et time sont requis'
      });
    }
    
    const result = await tableService.reserveTable(tableId, reservationId, date, time);
    
    res.json({
      success: true,
      message: 'Table réservée',
      ...result
    });
  } catch (error) {
    next(error);
  }
};

const releaseTable = async (req, res, next) => {
  try {
    const { tableId } = req.params;
    const { reservationId } = req.body;
    
    await tableService.releaseTable(tableId, reservationId);
    
    res.json({
      success: true,
      message: 'Table libérée'
    });
  } catch (error) {
    next(error);
  }
};

const getTableInfo = async (req, res, next) => {
  try {
    const { id } = req.params;
    const table = await tableService.getTableInfo(id);
    
    res.json({
      success: true,
      data: table
    });
  } catch (error) {
    next(error);
  }
};

const getAllTables = async (req, res, next) => {
  try {
    const filters = {
      location: req.query.location,
      isActive: req.query.isActive,
      minCapacity: req.query.minCapacity,
      maxCapacity: req.query.maxCapacity
    };
    
    const tables = await tableService.getAllTables(filters);
    
    res.json({
      success: true,
      count: tables.length,
      data: tables
    });
  } catch (error) {
    next(error);
  }
};

const createTable = async (req, res, next) => {
  try {
    const table = await tableService.createTable(req.body);
    
    res.status(201).json({
      success: true,
      message: 'Table créée',
      data: table
    });
  } catch (error) {
    next(error);
  }
};

const getOccupancy = async (req, res, next) => {
  try {
    const { date } = req.query;
    const occupancy = await tableService.getDailyOccupancy(date || new Date().toISOString().split('T')[0]);
    
    res.json({
      success: true,
      data: occupancy
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  checkAvailability,
  reserveTable,
  releaseTable,
  getTableInfo,
  getAllTables,
  createTable,
  getOccupancy
};