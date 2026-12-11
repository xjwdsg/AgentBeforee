<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-header">
        <h2>CodePilot AI</h2>
        <p>智能代码助手 · 让编程更高效</p>
      </div>
      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label for="username">用户名</label>
          <input 
            type="text" 
            id="username" 
            v-model="loginForm.username" 
            placeholder="请输入用户名或邮箱"
            required
            autocomplete="username"
          />
        </div>
        <div class="form-group">
          <label for="password">密码</label>
          <input 
            type="password" 
            id="password" 
            v-model="loginForm.password" 
            placeholder="请输入密码"
            required
            autocomplete="current-password"
          />
        </div>
        <button type="submit" class="login-btn" :disabled="loading">
          {{ loading ? '登录中...' : '登  录' }}
        </button>
        <div class="register-link">
          还没有账号？<router-link to="/register">立即注册</router-link>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import request from '../utils/request.js'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

const loginForm = reactive({
  username: '',
  password: ''
})

const loading = ref(false)
const router = useRouter()

const handleLogin = async () => {
  if (!loginForm.username || !loginForm.password) {
    ElMessage.error('请输入用户名和密码')
    return
  }

  loading.value = true

  try {
    const response = await request.post('/login', {
      username: loginForm.username,
      password: loginForm.password
    })

    if (response.data.code === 200) {
      const resData = response.data.data;
      // data 可能是对象 { token, id } 或纯 token 字符串
      const token = typeof resData === 'object' ? resData.token : resData;
      const userId = typeof resData === 'object' ? resData.id : '';

      localStorage.setItem('username', loginForm.username)
      localStorage.setItem('token', token)
      if (userId) localStorage.setItem('userId', userId)
      ElMessage.success('登录成功')
      router.push('/userhome/dashboard')
    } else {
      ElMessage.error('登录失败，请检查用户名和密码')
    }
  } catch (error) {
    console.error('登录请求失败:', error)
    ElMessage.error('登录请求失败，请稍后再试')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background:
    linear-gradient(rgba(5, 10, 24, 0.35), rgba(5, 10, 24, 0.55)),
    url('../assets/auth-bg.jpg') center / cover no-repeat;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}

.login-box {
  background: rgba(10, 18, 40, 0.82);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  padding: 40px;
  border-radius: 16px;
  border: 1px solid rgba(0, 255, 255, 0.22);
  box-shadow:
    0 20px 50px rgba(0, 0, 0, 0.55),
    0 0 30px rgba(0, 255, 255, 0.08);
  width: 100%;
  max-width: 390px;
  animation: fadeIn 0.5s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-20px); }
  to { opacity: 1; transform: translateY(0); }
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.login-header h2 {
  margin: 0 0 10px;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 1px;
  background: linear-gradient(135deg, #00ffff, #7c8cff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.login-header p {
  color: rgba(185, 210, 240, 0.72);
  margin: 0;
  font-size: 14px;
}

.form-group {
  margin-bottom: 22px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: rgba(190, 225, 255, 0.85);
  font-size: 13.5px;
  font-weight: 600;
}

.form-group input {
  width: 100%;
  padding: 12px 15px;
  border: 1px solid rgba(0, 255, 255, 0.2);
  border-radius: 10px;
  box-sizing: border-box;
  font-size: 14.5px;
  color: #e6f2ff;
  transition: all 0.25s;
  background-color: rgba(6, 14, 30, 0.65);
}

.form-group input::placeholder {
  color: rgba(160, 190, 225, 0.4);
}

.form-group input:focus {
  border-color: rgba(0, 255, 255, 0.35);
  background-color: rgba(6, 14, 30, 0.75);
  outline: none;
  box-shadow: none;
}

.form-group input:-webkit-autofill,
.form-group input:-webkit-autofill:hover,
.form-group input:-webkit-autofill:focus,
.form-group input:-webkit-autofill:active {
  -webkit-box-shadow: 0 0 0 1000px #081326 inset !important;
  -webkit-text-fill-color: #e6f2ff !important;
  caret-color: #e6f2ff;
  transition: background-color 5000s ease-in-out 0s;
}

.login-btn {
  width: 100%;
  padding: 13px;
  background: linear-gradient(135deg, #00d2ff, #667eea);
  color: #051020;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  font-weight: 700;
  letter-spacing: 2px;
}

.login-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 22px rgba(0, 210, 255, 0.35);
}

.login-btn:active {
  transform: translateY(1px);
}

.login-btn:disabled {
  background: rgba(102, 126, 234, 0.35);
  color: rgba(255, 255, 255, 0.55);
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.register-link {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
  color: rgba(180, 205, 235, 0.68);
}

.register-link a {
  color: #00ffff;
  text-decoration: none;
  font-weight: 600;
  transition: opacity 0.2s;
}

.register-link a:hover {
  opacity: 0.8;
}
</style>
