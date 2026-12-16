import { environment } from '../../environments/environment';

export const API_BASE_URL = environment.apiBaseUrl;

export const API_ENDPOINTS = {
  register: API_BASE_URL + '/api/users/register',
  login: API_BASE_URL + '/api/users/login',
  users: API_BASE_URL + '/api/users',
  profiles: API_BASE_URL + '/api/profiles',
  categories: API_BASE_URL + '/api/categories',
  mainCategories: API_BASE_URL + '/api/categories/main',
  ads: API_BASE_URL + '/api/ads',
  businesses: API_BASE_URL + '/api/businesses',
  businessCategories: API_BASE_URL + '/api/business-categories',
  businessItems: API_BASE_URL + '/api/business-items',
  adFavorites: API_BASE_URL + '/api/ad-favorites',
  regions: API_BASE_URL + '/api/regions',
};
