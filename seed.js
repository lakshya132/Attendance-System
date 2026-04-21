const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const Attendance = require('./models/Attendance');

dotenv.config();

connectDB().then(async () => {
  try {
    await Attendance.deleteMany();
    await User.deleteMany();

    const users = await User.insertMany([
      {
        name: 'Amit Sharma',
        collegeId: 'STU101',
        password: 'student123',
        role: 'student',
        department: 'Computer Science',
        semester: 5
      },
      {
        name: 'Priya Singh',
        collegeId: 'STU102',
        password: 'student123',
        role: 'student',
        department: 'Computer Science',
        semester: 5
      },
      {
        name: 'Rahul Verma',
        collegeId: 'STU103',
        password: 'student123',
        role: 'student',
        department: 'Computer Science',
        semester: 5
      },
      {
        name: 'Prof. Meena Rao',
        collegeId: 'TCH201',
        password: 'teacher123',
        role: 'teacher',
        subject: 'Web Technology',
        department: 'Computer Science'
      }
    ]);

    console.log('Demo users inserted successfully');
    console.log('Student Login: STU101 / student123');
    console.log('Teacher Login: TCH201 / teacher123');
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
});
