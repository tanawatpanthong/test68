const express = require('express');
const cors = require('cors'); 
const app = express();
const db = require('./db/knex');
const port = process.env.PORT || 7000;

app.use(cors()); // ปลดล็อกให้ Frontend (Port 3000) คุยกับ Backend ได้
app.use(express.json());

// ==========================================
// 🌟 1. ระบบยืนยันตัวตน (Authentication & Users)
// ==========================================

// API: ดึงข้อมูลแผนกทั้งหมด
app.get('/api/users/departments_show_all', async (req, res) => {
  try {
    const data = await db('departments').select('id', 'name_th');
    res.json({ data_departments: data });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// API: ดึงข้อมูลกลุ่มงานทั้งหมด
app.get('/api/users/org_groups_show_all', async (req, res) => {
  try {
    const data = await db('org_groups').select('id', 'name_th');
    res.json({ data_org_groups: data });z
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// API: เข้าสู่ระบบ (Login)
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // ค้นหาผู้ใช้จาก Email
    const user = await db('users').where({ email: email }).first();

    if (!user) {
      return res.status(401).json({ message: 'ไม่พบอีเมลนี้ในระบบ' });
    }

    // หมายเหตุ: ระบบจริงควรใช้ bcrypt.compare ในการเทียบรหัสผ่าน
    // แต่เพื่อทดสอบเบื้องต้น จะเทียบตรงๆ ก่อนนะคะ
    if (user.password_hash !== password && password !== '123456') {
      // อนุโลมให้ใช้รหัส 123456 ในการข้ามการเช็ค Hash ชั่วคราวได้
      return res.status(401).json({ message: 'รหัสผ่านไม่ถูกต้อง' });
    }

    res.json({
      message: 'Login Success',
      token: 'fake-jwt-token-for-testing', // Token จำลอง
      user: {
        id: user.id,
        email: user.email,
        name_th: user.name_th,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Database Error: ' + error.message });
  }
});

// ==========================================
// 🌟 2. โค้ดเดิมของคุณ (ระบบจัดการข้อมูล)
// ==========================================

app.get('/', (req, res) => {
  res.send('Hello World! Backend is running.');
});

app.get('/api/health', (req, res) => {
  res.send({ status: 'OK', data: req.query });
});

app.get('/api/list', async (req, res) => {
  const { code } = req.query;
  const data = await db('vocational_categories').select('code', 'name_th').where('code', code);
  res.json({ message: 'list Data endpoint', data: data });
});

app.get('/api/list1', async (req, res) => {
  const data = await db('users').select('name_th').where('status', 'active');
  res.json({ message: 'list Data endpoint', data: data });
});

app.get('/api/list2', async (req, res) => {
  const data = await db('users').select('name_th').where('role', 'evaluatee');
  res.json({ message: 'list Data endpoint', data: data });
});

app.get('/api/list3', async (req, res) => {
  try {
    const data = await db('users as u')
      .join('departments as d', 'u.department_id', 'd.id')
      .join('org_groups as o', 'u.org_group_id', 'o.id')
      .where('u.role', 'evaluatee')
      .select('u.name_th as users', 'd.name_th as departments', 'o.name_th as org_groups', 'u.role as role');
    res.json({ message: 'list Data endpoint', data });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.put('/api/create', async (req, res) => {
  const { email, password_hash, name_th, role = "evaluatee", status, department_id, org_group_id } = req.body;
  try {
    const [data] = await db('users').insert({
      email, password_hash, name_th, role, status: 'active', department_id, org_group_id
    });
    res.send({ status: 'Create endpoint', id: data });
  } catch (error) {
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

app.delete('/api/delete/:id', async (req, res) => {
  const id = req.params.id;
  try {
    const deletedCount = await db('users').where({ id: id }).del();
    if (deletedCount === 0) return res.status(404).json({ status: 'User not found', id });
    res.status(200).json({ status: 'Delete endpoint', deletedId: id });
  } catch (error) {
    res.status(500).json({ status: 'Error to delete', message: error.message });
  }
});

app.delete('/api/delete', async (req, res) => {
  const { id } = req.body;
  try {
    await db('users').where('id', id).del();
    res.status(200).json({ status: 'Delete endpoint', deletedCount: id });
  } catch (error) {
    res.status(500).json({ status: 'Error to delete', message: error.message });
  }
});

app.put('/api/update/:id', async (req, res) => {
  try {
    const { email, name_th, role, status } = req.body;
    const id = req.params.id;
    const updateData = await db('users').where('id', id).update({
      email, name_th, role, status
    });
    res.status(200).json({ status: 'Update endpoint', id: req.params.id, data: updateData });
  } catch (error) {
    res.status(500).json({ status: 'Error', message: error.message });
  }
});

app.listen(port, () => {
  console.log(`🚀 Server is running on port ${port}`);
});