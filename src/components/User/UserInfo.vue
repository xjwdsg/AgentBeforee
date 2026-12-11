<template>
  <div class="cyber-container">
    <!-- 粒子背景 -->
    <canvas ref="particleCanvas" class="particle-bg"></canvas>

    <!-- 扫描线 -->
    <div class="scan-line"></div>

    <!-- 网格背景 -->
    <div class="grid-bg"></div>

    <!-- 主卡片 -->
    <div class="cyber-card">
      <!-- 装饰角标 -->
      <div class="corner-tl"></div>
      <div class="corner-tr"></div>
      <div class="corner-bl"></div>
      <div class="corner-br"></div>

      <!-- 头部 -->
      <div class="card-header">
        <div class="header-line-left"></div>
        <div class="header-content">
          <span class="header-icon">🔐</span>
          <h2 class="glitch-text" data-text="安 全 中 心">安 全 中 心</h2>
        </div>
        <div class="header-line-right"></div>
      </div>

      <!-- 用户信息条 -->
      <div class="user-strip">
        <div class="strip-dot"></div>
        <span class="strip-label">IDENTITY</span>
        <span class="strip-value">{{ username }}</span>
        <div class="strip-status">
          <span class="status-pulse"></span>
          ONLINE
        </div>
      </div>

      <!-- 表单区域 -->
      <div class="form-section">
        <!-- 当前密码 -->
        <div class="input-group">
          <label class="input-label">
            <span class="label-icon">🔑</span>
            当前密码
          </label>
          <div class="input-wrapper">
            <input
              v-model="currentPassword"
              :type="showCurrent ? 'text' : 'password'"
              class="cyber-input"
              placeholder="输入当前密码"
            />
            <span class="input-border"></span>
            <button class="toggle-btn" @click="showCurrent = !showCurrent" type="button">
              {{ showCurrent ? '🙈' : '👁️' }}
            </button>
          </div>
        </div>

        <!-- 新密码 -->
        <div class="input-group">
          <label class="input-label">
            <span class="label-icon">🆕</span>
            新密码
          </label>
          <div class="input-wrapper">
            <input
              v-model="newPassword"
              :type="showNew ? 'text' : 'password'"
              class="cyber-input"
              placeholder="输入新密码（至少6位）"
              @input="checkMatch"
            />
            <span class="input-border"></span>
            <button class="toggle-btn" @click="showNew = !showNew" type="button">
              {{ showNew ? '🙈' : '👁️' }}
            </button>
          </div>
        </div>

        <!-- 密码强度条 -->
        <div v-if="newPassword" class="strength-section">
          <div class="strength-bar">
            <div class="strength-fill" :class="strengthLevel" :style="{ width: strengthPercent + '%' }"></div>
          </div>
          <span class="strength-text" :class="strengthLevel">{{ strengthLabel }}</span>
        </div>

        <!-- 确认密码 -->
        <div class="input-group">
          <label class="input-label">
            <span class="label-icon">✅</span>
            确认新密码
          </label>
          <div class="input-wrapper">
            <input
              v-model="confirmPassword"
              :type="showConfirm ? 'text' : 'password'"
              class="cyber-input"
              placeholder="再次输入新密码"
              @input="checkMatch"
            />
            <span class="input-border"></span>
            <button class="toggle-btn" @click="showConfirm = !showConfirm" type="button">
              {{ showConfirm ? '🙈' : '👁️' }}
            </button>
          </div>
        </div>

        <!-- 匹配状态 -->
        <div v-if="confirmPassword" class="match-status" :class="matchResult.class">
          <span class="match-icon">{{ matchResult.icon }}</span>
          <span>{{ matchResult.text }}</span>
        </div>

        <!-- 提交按钮 -->
        <button
          class="cyber-btn"
          :class="{ 'btn-active': canSubmit && !submitting }"
          :disabled="!canSubmit || submitting"
          @click="handleSubmit"
        >
          <span class="btn-text">{{ submitting ? '提 交 中...' : '确 认 修 改' }}</span>
          <span class="btn-glitch"></span>
          <span class="btn-sweep"></span>
        </button>
      </div>

      <!-- 底部装饰 -->
      <div class="card-footer">
        <div class="footer-line"></div>
        <span class="footer-text">SECURE CHANNEL · AES-256 ENCRYPTED</span>
        <div class="footer-line"></div>
      </div>
    </div>

    <!-- 成功弹窗 -->
    <Teleport to="body">
      <div v-if="showSuccess" class="overlay" @click.self="showSuccess = false">
        <div class="success-modal">
          <div class="success-ring">
            <div class="ring-outer"></div>
            <div class="ring-inner"></div>
            <span class="success-check">✓</span>
          </div>
          <h3 class="success-title">密码修改成功</h3>
          <p class="success-sub">您的账户已通过安全通道更新</p>
          <button class="cyber-btn btn-active" @click="showSuccess = false">
            <span class="btn-text">返 回</span>
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import request from '../../utils/request.js'
import { ElMessage } from 'element-plus'

// 当前用户名
const username = ref(localStorage.getItem('username') || 'Unknown')

// 密码字段
const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')

// 显示/隐藏切换
const showCurrent = ref(false)
const showNew = ref(false)
const showConfirm = ref(false)

// 成功弹窗
const showSuccess = ref(false)

// 粒子画布
const particleCanvas = ref(null)
let animFrame = null

// 密码强度计算
const strengthLevel = computed(() => {
  const pwd = newPassword.value
  if (!pwd) return ''
  let score = 0
  if (pwd.length >= 6) score++
  if (pwd.length >= 10) score++
  if (/[A-Z]/.test(pwd)) score++
  if (/[0-9]/.test(pwd)) score++
  if (/[^A-Za-z0-9]/.test(pwd)) score++
  if (score <= 1) return 'weak'
  if (score <= 3) return 'medium'
  return 'strong'
})

const strengthPercent = computed(() => {
  const map = { weak: 33, medium: 66, strong: 100 }
  return map[strengthLevel.value] || 0
})

const strengthLabel = computed(() => {
  const map = { weak: '弱', medium: '中等', strong: '强' }
  return map[strengthLevel.value] || ''
})

// 密码匹配检查
const matchResult = computed(() => {
  if (!confirmPassword.value) return { icon: '', text: '', class: '' }
  if (!newPassword.value) return { icon: '⚠️', text: '请先输入新密码', class: 'warn' }
  if (newPassword.value === confirmPassword.value) {
    return { icon: '✅', text: '密码匹配成功', class: 'match' }
  }
  return { icon: '❌', text: '两次密码不一致', class: 'mismatch' }
})

const canSubmit = computed(() => {
  return (
    currentPassword.value.length > 0 &&
    newPassword.value.length >= 6 &&
    newPassword.value === confirmPassword.value
  )
})

// 提交修改密码
const submitting = ref(false)

const handleSubmit = async () => {
  if (!canSubmit.value || submitting.value) return

  if (!username.value) {
    ElMessage.error('未获取到用户信息，请重新登录')
    return
  }

  submitting.value = true

  try {
    const response = await request.post('/user/change-message', {
      username: username.value,
      oldPassword: currentPassword.value,
      newPassword: newPassword.value
    })

    if (response.data.code === 200) {
      showSuccess.value = true
      currentPassword.value = ''
      newPassword.value = ''
      confirmPassword.value = ''
    } else {
      ElMessage.error(response.data.message || '密码修改失败')
    }
  } catch (error) {
    console.error('密码修改请求失败:', error)
    ElMessage.error('网络请求失败，请稍后再试')
  } finally {
    submitting.value = false
  }
}

const checkMatch = () => {
  // 由 computed 自动处理
}

// 粒子动画
const initParticles = () => {
  const canvas = particleCanvas.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  let w, h
  const particles = []

  const resize = () => {
    w = canvas.width = canvas.offsetWidth
    h = canvas.height = canvas.offsetHeight
  }
  resize()
  window.addEventListener('resize', resize)

  for (let i = 0; i < 80; i++) {
    particles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      r: Math.random() * 1.8 + 0.5,
      alpha: Math.random() * 0.6 + 0.2
    })
  }

  const draw = () => {
    ctx.clearRect(0, 0, w, h)
    particles.forEach((p, i) => {
      p.x += p.vx
      p.y += p.vy
      if (p.x < 0 || p.x > w) p.vx *= -1
      if (p.y < 0 || p.y > h) p.vy *= -1

      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(0, 255, 255, ${p.alpha})`
      ctx.fill()

      // 连线
      for (let j = i + 1; j < particles.length; j++) {
        const dx = p.x - particles[j].x
        const dy = p.y - particles[j].y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 100) {
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(particles[j].x, particles[j].y)
          ctx.strokeStyle = `rgba(0, 255, 255, ${0.08 * (1 - dist / 100)})`
          ctx.lineWidth = 0.5
          ctx.stroke()
        }
      }
    })
    animFrame = requestAnimationFrame(draw)
  }
  draw()
}

onMounted(() => {
  nextTick(() => initParticles())
})

onUnmounted(() => {
  cancelAnimationFrame(animFrame)
})
</script>

<style scoped>
/* ==================== 容器 & 背景 ==================== */
.cyber-container {
  position: relative;
  height: 100%;
  min-height: 520px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: radial-gradient(ellipse at center, #0a0f1e 0%, #050a14 100%);
  border-radius: 20px;
  isolation: isolate;
}

.particle-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  pointer-events: none;
}

.grid-bg {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(0, 255, 255, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 255, 255, 0.03) 1px, transparent 1px);
  background-size: 30px 30px;
  z-index: 0;
  pointer-events: none;
  mask-image: radial-gradient(ellipse 70% 70% at 50% 50%, black 30%, transparent 70%);
}

.scan-line {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    rgba(0, 255, 255, 0.015) 2px,
    rgba(0, 255, 255, 0.015) 4px
  );
  animation: scanMove 4s linear infinite;
}

@keyframes scanMove {
  0% { transform: translateY(-100%); }
  100% { transform: translateY(100%); }
}

/* ==================== 主卡片 ==================== */
.cyber-card {
  position: relative;
  z-index: 2;
  width: 460px;
  max-width: 90%;
  padding: 30px 36px 24px;
  background: rgba(10, 18, 40, 0.85);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(0, 255, 255, 0.2);
  border-radius: 16px;
  box-shadow:
    0 0 30px rgba(0, 255, 255, 0.08),
    inset 0 0 30px rgba(0, 255, 255, 0.02);
  clip-path: polygon(
    0% 12px, 12px 0%, calc(100% - 12px) 0%, 100% 12px,
    100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0% calc(100% - 12px)
  );
}

/* 四角装饰 */
.corner-tl, .corner-tr, .corner-bl, .corner-br {
  position: absolute;
  width: 20px;
  height: 20px;
  border-color: #00ffff;
  border-style: solid;
  z-index: 3;
  pointer-events: none;
}
.corner-tl { top: 3px; left: 3px; border-width: 2px 0 0 2px; border-radius: 3px 0 0 0; }
.corner-tr { top: 3px; right: 3px; border-width: 2px 2px 0 0; border-radius: 0 3px 0 0; }
.corner-bl { bottom: 3px; left: 3px; border-width: 0 0 2px 2px; border-radius: 0 0 0 3px; }
.corner-br { bottom: 3px; right: 3px; border-width: 0 2px 2px 0; border-radius: 0 0 3px 0; }

/* ==================== 头部 ==================== */
.card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.header-line-left,
.header-line-right {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(0, 255, 255, 0.4), transparent);
}

.header-content {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.header-icon {
  font-size: 24px;
  filter: drop-shadow(0 0 6px rgba(0, 255, 255, 0.6));
}

.glitch-text {
  font-size: 20px;
  font-weight: 700;
  color: #00ffff;
  letter-spacing: 6px;
  text-shadow: 0 0 10px rgba(0, 255, 255, 0.5), 0 0 30px rgba(0, 255, 255, 0.3);
  position: relative;
  margin: 0;
  white-space: nowrap;
}

/* ==================== 用户条 ==================== */
.user-strip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 14px;
  margin-bottom: 22px;
  background: rgba(0, 255, 255, 0.04);
  border: 1px solid rgba(0, 255, 255, 0.12);
  border-radius: 8px;
  font-size: 12px;
  font-family: 'Courier New', monospace;
}

.strip-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #00ffff;
  box-shadow: 0 0 8px #00ffff;
  animation: dotPulse 2s ease-in-out infinite;
}

@keyframes dotPulse {
  0%, 100% { opacity: 1; box-shadow: 0 0 8px #00ffff; }
  50% { opacity: 0.3; box-shadow: 0 0 2px #00ffff; }
}

.strip-label {
  color: rgba(0, 255, 255, 0.5);
  letter-spacing: 2px;
  font-size: 11px;
}

.strip-value {
  color: #8af;
  flex: 1;
}

.strip-status {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #0f6;
  font-size: 11px;
}

.status-pulse {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #0f6;
  box-shadow: 0 0 6px #0f6;
  animation: dotPulse 1.5s ease-in-out infinite;
}

/* ==================== 表单 ==================== */
.form-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.input-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: rgba(0, 255, 255, 0.7);
  letter-spacing: 2px;
  font-weight: 500;
}

.label-icon {
  font-size: 14px;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.cyber-input {
  width: 100%;
  padding: 12px 44px 12px 16px;
  background: rgba(0, 20, 40, 0.6);
  border: 1px solid rgba(0, 255, 255, 0.25);
  border-radius: 8px;
  color: #c8e6ff;
  font-size: 14px;
  font-family: 'Courier New', 'Consolas', monospace;
  letter-spacing: 1px;
  outline: none;
  transition: all 0.3s ease;
}

.cyber-input::placeholder {
  color: rgba(0, 255, 255, 0.2);
  letter-spacing: 1px;
}

.cyber-input:focus {
  border-color: #00ffff;
  box-shadow: 0 0 15px rgba(0, 255, 255, 0.15), inset 0 0 10px rgba(0, 255, 255, 0.05);
  background: rgba(0, 30, 60, 0.7);
}

.input-border {
  position: absolute;
  bottom: 0;
  left: 10%;
  width: 0;
  height: 1px;
  background: #00ffff;
  transition: width 0.4s ease;
  pointer-events: none;
}

.cyber-input:focus ~ .input-border {
  width: 80%;
}

.toggle-btn {
  position: absolute;
  right: 8px;
  background: none;
  border: none;
  font-size: 16px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: background 0.2s;
  color: #00ffff;
  line-height: 1;
}

.toggle-btn:hover {
  background: rgba(0, 255, 255, 0.1);
}

/* ==================== 密码强度 ==================== */
.strength-section {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 2px;
}

.strength-bar {
  flex: 1;
  height: 3px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 2px;
  overflow: hidden;
}

.strength-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 0.5s ease;
}

.strength-fill.weak { background: linear-gradient(90deg, #ff4444, #ff6644); box-shadow: 0 0 8px rgba(255, 68, 68, 0.5); }
.strength-fill.medium { background: linear-gradient(90deg, #ffaa00, #ffcc00); box-shadow: 0 0 8px rgba(255, 170, 0, 0.5); }
.strength-fill.strong { background: linear-gradient(90deg, #00ff88, #00ffff); box-shadow: 0 0 8px rgba(0, 255, 136, 0.5); }

.strength-text {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 2px;
  min-width: 32px;
  text-align: right;
}

.strength-text.weak { color: #ff4444; }
.strength-text.medium { color: #ffaa00; }
.strength-text.strong { color: #00ff88; }

/* ==================== 匹配状态 ==================== */
.match-status {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 1px;
  animation: fadeSlideIn 0.3s ease;
}

@keyframes fadeSlideIn {
  from { opacity: 0; transform: translateY(-6px); }
  to { opacity: 1; transform: translateY(0); }
}

.match-status.match {
  background: rgba(0, 255, 136, 0.08);
  border: 1px solid rgba(0, 255, 136, 0.25);
  color: #00ff88;
}

.match-status.mismatch {
  background: rgba(255, 68, 68, 0.08);
  border: 1px solid rgba(255, 68, 68, 0.25);
  color: #ff4444;
}

.match-status.warn {
  background: rgba(255, 170, 0, 0.08);
  border: 1px solid rgba(255, 170, 0, 0.25);
  color: #ffaa00;
}

.match-icon {
  font-size: 16px;
}

/* ==================== 提交按钮 ==================== */
.cyber-btn {
  position: relative;
  width: 100%;
  padding: 14px;
  margin-top: 6px;
  background: rgba(0, 255, 255, 0.06);
  border: 1px solid rgba(0, 255, 255, 0.3);
  border-radius: 8px;
  color: rgba(0, 255, 255, 0.4);
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 6px;
  cursor: not-allowed;
  overflow: hidden;
  transition: all 0.4s ease;
  font-family: inherit;
}

.cyber-btn.btn-active {
  background: rgba(0, 255, 255, 0.1);
  border-color: #00ffff;
  color: #00ffff;
  cursor: pointer;
  box-shadow: 0 0 20px rgba(0, 255, 255, 0.2), inset 0 0 20px rgba(0, 255, 255, 0.05);
  text-shadow: 0 0 10px rgba(0, 255, 255, 0.6);
}

.cyber-btn.btn-active:hover {
  background: rgba(0, 255, 255, 0.18);
  box-shadow: 0 0 35px rgba(0, 255, 255, 0.35), inset 0 0 30px rgba(0, 255, 255, 0.08);
  transform: translateY(-2px);
}

.cyber-btn.btn-active:active {
  transform: scale(0.97);
}

.btn-glitch {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent 0%, rgba(0,255,255,0.1) 50%, transparent 100%);
  transform: translateX(-100%);
  transition: none;
  pointer-events: none;
}

.cyber-btn.btn-active:hover .btn-glitch {
  animation: glitchSweep 0.6s ease forwards;
}

@keyframes glitchSweep {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

.btn-sweep {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 40%, rgba(0,255,255,0.06) 50%, transparent 60%);
  transform: translateY(-100%);
  pointer-events: none;
}

.cyber-btn.btn-active:hover .btn-sweep {
  animation: sweepDown 1.5s ease infinite;
}

@keyframes sweepDown {
  0% { transform: translateY(-100%); }
  100% { transform: translateY(100%); }
}

.btn-text {
  position: relative;
  z-index: 1;
}

/* ==================== 底部 ==================== */
.card-footer {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 22px;
}

.footer-line {
  flex: 1;
  height: 1px;
  background: rgba(0, 255, 255, 0.1);
}

.footer-text {
  font-size: 9px;
  color: rgba(0, 255, 255, 0.25);
  letter-spacing: 3px;
  font-family: 'Courier New', monospace;
  white-space: nowrap;
}

/* ==================== 成功弹窗 ==================== */
.overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(6px);
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.success-modal {
  background: rgba(10, 18, 40, 0.95);
  border: 1px solid rgba(0, 255, 136, 0.3);
  border-radius: 20px;
  padding: 40px 36px 30px;
  text-align: center;
  box-shadow: 0 0 60px rgba(0, 255, 136, 0.15);
  animation: modalPop 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

@keyframes modalPop {
  from { transform: scale(0.8); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

.success-ring {
  position: relative;
  width: 80px;
  height: 80px;
  margin: 0 auto 20px;
}

.ring-outer {
  position: absolute;
  inset: 0;
  border: 2px solid rgba(0, 255, 136, 0.3);
  border-radius: 50%;
  animation: ringSpin 3s linear infinite;
}

.ring-inner {
  position: absolute;
  inset: 8px;
  border: 2px solid rgba(0, 255, 136, 0.5);
  border-radius: 50%;
  animation: ringSpin 2s linear infinite reverse;
}

@keyframes ringSpin {
  100% { transform: rotate(360deg); }
}

.success-check {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  color: #00ff88;
  text-shadow: 0 0 15px rgba(0, 255, 136, 0.6);
}

.success-title {
  font-size: 22px;
  color: #00ff88;
  letter-spacing: 4px;
  margin: 0 0 8px;
  text-shadow: 0 0 10px rgba(0, 255, 136, 0.4);
}

.success-sub {
  font-size: 13px;
  color: rgba(0, 255, 136, 0.5);
  margin: 0 0 24px;
  letter-spacing: 2px;
}

.success-modal .cyber-btn {
  width: 200px;
  margin: 0 auto;
}
</style>
