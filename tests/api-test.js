const baseURL = 'http://172.21.195.171:3001';
const TEST_EMAIL = 'rueilian.ting1639@gmail.com';
const TEST_PASSWORD = 'helloworld';

async function test() {
  try {
    // 1. 登入
    console.log('1️⃣  測試登入...');
    const loginRes = await fetch(`${baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: TEST_EMAIL, password: TEST_PASSWORD }),
      credentials: 'include'
    });
    console.log(`   Status: ${loginRes.status} ${loginRes.statusText}`);
    const loginData = await loginRes.json();
    console.log(`   ✓ 登入${loginRes.ok ? '成功' : '失敗'}\n`);

    // 2. 獲取景點
    console.log('2️⃣  測試景點列表...');
    const attractRes = await fetch(`${baseURL}/api/attractions?page=1&limit=10`, {
      credentials: 'include'
    });
    console.log(`   Status: ${attractRes.status}`);
    const attractData = await attractRes.json();
    console.log(`   ✓ 景點數量: ${attractData.data?.length || 0}\n`);

    // 3. 測試住宿
    console.log('3️⃣  測試住宿列表...');
    const accommodRes = await fetch(`${baseURL}/api/accommodations?page=1&limit=10`, {
      credentials: 'include'
    });
    console.log(`   Status: ${accommodRes.status}`);
    console.log(`   ✓ 住宿獲取${accommodRes.ok ? '成功' : '失敗'}\n`);

    console.log('✅ 基本API測試完成！');
  } catch (err) {
    console.error('❌ 錯誤:', err.message);
  }
}

test();
