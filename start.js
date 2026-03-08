const { spawn } = require('child_process');
const path = require('path');

console.clear();
console.log('\n🚀 Starting Student Feedback System...\n');

const backend = spawn('npm', ['start'], {
  cwd: path.join(__dirname, 'backend'),
  shell: true,
  env: { ...process.env, NODE_NO_WARNINGS: '1', SUPPRESS_SUPPORT: '1' }
});

const frontend = spawn('npm', ['start'], {
  cwd: path.join(__dirname, 'frontend'),
  shell: true,
  env: { ...process.env, NODE_NO_WARNINGS: '1', SUPPRESS_SUPPORT: '1', BROWSER: 'none' }
});

let backendReady = false;
let frontendReady = false;
let systemReady = false;

backend.stdout.on('data', (data) => {
  const output = data.toString();
  
  if (output.includes('Backend server running') && !backendReady) {
    backendReady = true;
    console.log('✅ Backend:  http://localhost:5000');
    checkBothReady();
  } else if (systemReady) {
    // Show activity logs after system is ready
    showActivityLog(output);
  }
});

frontend.stdout.on('data', (data) => {
  const output = data.toString();
  if (output.includes('webpack compiled') && !frontendReady) {
    frontendReady = true;
    console.log('✅ Frontend: http://localhost:3001');
    checkBothReady();
  }
});

backend.stderr.on('data', (data) => {
  const error = data.toString();
  if (!error.includes('ExperimentalWarning') && !error.includes('DeprecationWarning')) {
    console.error('❌ Backend Error:', error);
  }
});

frontend.stderr.on('data', (data) => {
  const error = data.toString();
  if (!error.includes('ExperimentalWarning') && !error.includes('DeprecationWarning')) {
    console.error('❌ Frontend Error:', error);
  }
});

function showActivityLog(output) {
  const timestamp = new Date().toLocaleTimeString();
  
  // Registration
  if (output.includes('New user registered:')) {
    const email = output.split('New user registered:')[1]?.trim();
    console.log(`👤 [${timestamp}] New user registered: ${email}`);
  }
  
  // Google Login activity
  else if (output.includes('User logged in via Google:')) {
    const info = output.split('User logged in via Google:')[1]?.trim();
    if (info?.includes('(Admin)')) {
      console.log(`👑 [${timestamp}] Admin logged in (Google): ${info.replace('(Admin)', '').trim()}`);
    } else {
      console.log(`🔐 [${timestamp}] User logged in (Google): ${info}`);
    }
  }
  
  // Regular Login activity
  else if (output.includes('User logged in:')) {
    const info = output.split('User logged in:')[1]?.trim();
    if (info?.includes('(Admin)')) {
      console.log(`� [${timestamp}] Admin logged in: ${info.replace('(Admin)', '').trim()}`);
    } else {
      console.log(`🔐 [${timestamp}] User logged in: ${info}`);
    }
  }
  
  // Logout activity
  else if (output.includes('User logged out:')) {
    const email = output.split('User logged out:')[1]?.trim();
    console.log(`� [${timestamp}] User logged out: ${email}`);
  }
  
  // Feedback submission
  else if (output.includes('Feedback submitted:')) {
    const info = output.split('Feedback submitted:')[1]?.trim();
    console.log(`� [${timestamp}] Feedback submitted: ${info}`);
  }
  
  // Community post
  else if (output.includes('Community post created:')) {
    const info = output.split('Community post created:')[1]?.trim();
    console.log(`💬 [${timestamp}] Community post: ${info}`);
  }
  
  // Department verification
  else if (output.includes('Department verified:')) {
    const info = output.split('Department verified:')[1]?.trim();
    console.log(`✔️  [${timestamp}] Department verified: ${info}`);
  }
}

function checkBothReady() {
  if (backendReady && frontendReady) {
    console.log('\n✨ All services ready!\n');
    console.log('📊 Activity Log:');
    console.log('─────────────────────────────────────\n');
    systemReady = true;
  }
}

process.on('SIGINT', () => {
  console.log('\n\n👋 Shutting down...\n');
  backend.kill();
  frontend.kill();
  process.exit();
});
