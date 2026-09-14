'use strict';

/**
 * smtp-einstellung service
 */

const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::smtp-einstellung.smtp-einstellung');
