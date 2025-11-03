// Use mock database for development if AWS not configured
const useMockDB = !process.env.AWS_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID === 'your_access_key_here';

let dbModule;
if (useMockDB) {
  console.log('🔧 Using mock database for development');
  dbModule = require('./mock-database');
} else {
  console.log('☁️ Using AWS DynamoDB');
  const { dynamodb } = require('../config/aws');
  
  // DynamoDB implementation
  dbModule = {
    create: async (tableName, item) => {
      const params = {
        TableName: tableName,
        Item: { ...item, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
      };
      return await dynamodb.put(params).promise();
    },
    getById: async (tableName, id) => {
      const params = { TableName: tableName, Key: { id } };
      const result = await dynamodb.get(params).promise();
      return result.Item;
    },
    getAll: async (tableName) => {
      const params = { TableName: tableName };
      const result = await dynamodb.scan(params).promise();
      return result.Items;
    },
    update: async (tableName, id, updates) => {
      const updateExpression = [];
      const expressionAttributeValues = {};
      const expressionAttributeNames = {};
      
      Object.keys(updates).forEach(key => {
        updateExpression.push(`#${key} = :${key}`);
        expressionAttributeNames[`#${key}`] = key;
        expressionAttributeValues[`:${key}`] = updates[key];
      });
      
      expressionAttributeNames['#updatedAt'] = 'updatedAt';
      expressionAttributeValues[':updatedAt'] = new Date().toISOString();
      updateExpression.push('#updatedAt = :updatedAt');
      
      const params = {
        TableName: tableName,
        Key: { id },
        UpdateExpression: `SET ${updateExpression.join(', ')}`,
        ExpressionAttributeNames: expressionAttributeNames,
        ExpressionAttributeValues: expressionAttributeValues,
        ReturnValues: 'ALL_NEW'
      };
      
      const result = await dynamodb.update(params).promise();
      return result.Attributes;
    },
    deleteById: async (tableName, id) => {
      const params = { TableName: tableName, Key: { id } };
      return await dynamodb.delete(params).promise();
    }
  };
}

const TABLE_PREFIX = process.env.DYNAMODB_TABLE_PREFIX || 'smartbill';

const tables = {
  TEMPLATES: `${TABLE_PREFIX}-templates`,
  INVOICES: `${TABLE_PREFIX}-invoices`,
  SHOP_SETTINGS: `${TABLE_PREFIX}-shop-settings`
};

const { create, getById, getAll, update, deleteById } = dbModule;

module.exports = {
  tables,
  create,
  getById,
  getAll,
  update,
  deleteById
};