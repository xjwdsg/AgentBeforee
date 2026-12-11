<template>
  <div class="register-container">
    <div class="register-box">
      <div class="register-header">
        <h2>CodePilot AI</h2>
        <p>创建新账号，开启智能编程之旅</p>
      </div>
      <form @submit.prevent="handleRegister">
        <!-- 邮箱输入 -->
        <div class="form-group">
          <label for="email">邮箱地址</label>
          <input 
            type="email" 
            id="email" 
            v-model="registerForm.email" 
            placeholder="请输入您的邮箱"
            required
            autocomplete="email"
          />
        </div>

        <!-- 验证码输入 -->
        <div class="form-group">
          <label for="code">邮箱验证码</label>
          <div class="code-input-group">
            <input 
              type="text" 
              id="code" 
              v-model="registerForm.code" 
              placeholder="请输入验证码"
              required
              autocomplete="off"
            />
            <button 
              type="button" 
              class="code-btn" 
              :disabled="isCountingDown || !isEmailValid"
              @click="sendCode"
            >
              {{ codeBtnText }}
            </button>
          </div>
        </div>

        <!-- 密码输入 -->
        <div class="form-group">
          <label for="password">设置密码</label>
          <input 
            type="password" 
            id="password" 
            v-model="registerForm.password" 
            placeholder="请输入密码（至少6位）"
            required
            autocomplete="new-password"
            minlength="6"
          />
        </div>

        <!-- 确认密码输入 -->
        <div class="form-group">
          <label for="confirmPassword">确认密码</label>
          <input 
            type="password" 
            id="confirmPassword" 
            v-model="registerForm.confirmPassword" 
            placeholder="请再次输入密码"
            required
            autocomplete="new-password"
            minlength="6"
          />
        </div>

        <!-- 注册按钮 -->
        <button type="submit" class="register-btn" :disabled="loading">
          {{ loading ? '注册中...' : '立即注册' }}
        </button>
        
        <div class="login-link">
             已有账号？<router-link to="/login">立即登录</router-link>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, computed } from 'vue'
import request from '../utils/request.js'
import {ElMessage} from 'element-plus'
import { useRouter } from 'vue-router'
const router = useRouter()
const registerForm = reactive({
  email: '',
  code: '',
  password: '',
  confirmPassword: ''
})

const loading = ref(false)
const countDown = ref(0)
const isCountingDown = computed(() => countDown.value > 0)
const isEmailValid = computed(() => {
  // 简单的邮箱正则验证
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(registerForm.email)
})

const codeBtnText = computed(() => {
  return isCountingDown.value ? `${countDown.value}s后重发` : '获取验证码'
})

const sendCode = () => {
  if (!isEmailValid.value) {
    ElMessage.warning('请输入有效的邮箱地址')
    return
  }
  request.post('/send-email', {
    username: registerForm.email
  }).then(response => {
    if (response.data.code == 200) {
      ElMessage.success('验证码发送成功，请查收邮箱')
    } else {
      ElMessage.error(response.data.message || '验证码发送失败，请重试')
    }
  }).catch(() => {
    ElMessage.error('验证码发送失败，请稍后再试')
  })
  // 开始倒计时
  countDown.value = 60
  const timer = setInterval(() => {
    countDown.value--
    if (countDown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
}

const handleRegister = async () => {
  if (registerForm.password !== registerForm.confirmPassword) {
    ElMessage.warning('两次输入的密码不一致')
    return
  }

  loading.value = true
  try {
    const response = await request.post('/register', {
      username: registerForm.email,
      emailcode: registerForm.code,
      password: registerForm.password,
      type: 1
    })
    if (response.data.code === 200) {
      ElMessage.success('注册成功！')
      setTimeout(() => {
        router.push('/login')
      }, 1000)
    } else {
      ElMessage.error(response.data.message || '注册失败，请重试')
    }
  } catch (error) {
    console.error('注册请求失败:', error)
    ElMessage.error('注册请求失败，请稍后再试')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background:
    linear-gradient(rgba(5, 10, 24, 0.35), rgba(5, 10, 24, 0.55)),
    url('../assets/auth-bg.jpg') center / cover no-repeat;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}

.register-box {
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
  max-width: 420px;
  animation: fadeIn 0.5s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-20px); }
  to { opacity: 1; transform: translateY(0); }
}

.register-header {
  text-align: center;
  margin-bottom: 28px;
}

.register-header h2 {
  margin: 0 0 10px;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 1px;
  background: linear-gradient(135deg, #00ffff, #7c8cff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.register-header p {
  color: rgba(185, 210, 240, 0.72);
  margin: 0;
  font-size: 14px;
}

.form-group {
  margin-bottom: 18px;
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

/* 验证码输入框特殊样式 */
.code-input-group {
  display: flex;
  gap: 10px;
}

.code-input-group input {
  flex: 1;
}

.code-btn {
  padding: 0 15px;
  white-space: nowrap;
  background-color: rgba(0, 255, 255, 0.08);
  color: #00ffff;
  border: 1px solid rgba(0, 255, 255, 0.3);
  border-radius: 10px;
  cursor: pointer;
  font-size: 13.5px;
  transition: all 0.25s;
  min-width: 104px;
}

.code-btn:hover:not(:disabled) {
  background-color: rgba(0, 255, 255, 0.18);
  border-color: #00ffff;
}

.code-btn:disabled {
  color: rgba(160, 190, 225, 0.4);
  border-color: rgba(0, 255, 255, 0.12);
  cursor: not-allowed;
  background-color: rgba(6, 14, 30, 0.4);
}

.register-btn {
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
  margin-top: 10px;
}

.register-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 22px rgba(0, 210, 255, 0.35);
}

.register-btn:active {
  transform: translateY(1px);
}

.register-btn:disabled {
  background: rgba(102, 126, 234, 0.35);
  color: rgba(255, 255, 255, 0.55);
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.login-link {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
  color: rgba(180, 205, 235, 0.68);
}

.login-link a {
  color: #00ffff;
  text-decoration: none;
  font-weight: 600;
  transition: opacity 0.2s;
}

.login-link a:hover {
  opacity: 0.8;
}
</style>