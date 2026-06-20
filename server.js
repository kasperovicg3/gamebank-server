const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

let db = {
  users: {
    'Rosich': { balance: 99999, password: 'admin123' },
    'PlayerOne': { balance: 5000, password: '1234' },
    'DarkKnight': { balance: 3200, password: '1234' },
    'MageLuna': { balance: 7800, password: '1234' }
  },
  announcements: []
};

app.get('/api/users', (req, res) => {
  const users = {};
  for (let [nick, data] of Object.entries(db.users)) {
    users[nick] = { balance: data.balance };
  }
  res.json(users);
});

app.post('/api/register', (req, res) => {
  const { nick, password } = req.body;
  if (!nick || !password || nick.length < 3) return res.json({ error: 'Минимум 3 символа' });
  if (db.users[nick]) return res.json({ error: 'Ник занят' });
  db.users[nick] = { balance: 1000, password };
  res.json({ success: true });
});

app.post('/api/login', (req, res) => {
  const { nick, password } = req.body;
  if (!db.users[nick]) return res.json({ error: 'Не найден' });
  if (db.users[nick].password !== password) return res.json({ error: 'Неверный пароль' });
  res.json({ balance: db.users[nick].balance });
});

app.post('/api/transfer', (req, res) => {
  const { from, to, amount } = req.body;
  const amt = parseInt(amount);
  if (!from || !to || !amt || amt < 1) return res.json({ error: 'Неверные данные' });
  if (from === to) return res.json({ error: 'Нельзя себе' });
  if (!db.users[from] || !db.users[to]) return res.json({ error: 'Пользователь не найден' });
  if (db.users[from].balance < amt) return res.json({ error: 'Недостаточно средств' });
  db.users[from].balance -= amt;
  db.users[to].balance += amt;
  res.json({ success: true, senderBalance: db.users[from].balance });
});

app.listen(process.env.PORT || 3000);
