/**
 * request.js —— 统一请求封装
 *
 * 后端已开启 deny-by-default 鉴权：
 *  - 所有非白名单接口都必须携带 authorization 请求头（值为 localStorage 中的 token，直接传原样）
 *  - 前端不再使用 userId 调用接口，用户身份由 token 识别
 *
 * 这里统一做两件事：
 *  1. 请求拦截器：自动给每个请求加上 authorization 头
 *  2. 响应拦截器：收到 401（token 缺失/过期）时清除登录态并跳转登录页
 */
import axios from 'axios';
import router from '../router/router.js';

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/+$/, '');

const request = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000
});

// 请求拦截器：自动携带 token
request.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers['authorization'] = token;
  }
  return config;
});

// 响应拦截器：401 → 清登录态跳登录页（token 过期/失效场景）
request.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.data?.code === 401)) {
      localStorage.removeItem('token');
      localStorage.removeItem('userId');
      router.replace('/login');
    }
    return Promise.reject(error);
  }
);

export default request;
