const User = require('../models/User');
const Faculty = require('../models/Faculty');
const Exam = require('../models/Exam');
const Room = require('../models/Room');
const Leave = require('../models/Leave');

const seedDatabase = async () => {
  try {
    // Check if faculty, exams, rooms, and leaves exist
    const facultyCount = await Faculty.countDocuments();
    const examCount = await Exam.countDocuments();
    const roomCount = await Room.countDocuments();
    const leaveCount = await Leave.countDocuments();
    
    if (facultyCount > 0 && examCount > 0 && roomCount > 0 && leaveCount > 0) {
      console.log('Demo accounts, exams, rooms, and leaves already exist. Skipping seed.');
      return;
    }

    console.log('Clearing database for fresh seeding...');
    await User.deleteMany();
    await Faculty.deleteMany();
    await Exam.deleteMany();
    await Room.deleteMany();
    await Leave.deleteMany();

    console.log('Seeding admin account...');
    // Create Admin
    await User.create({
      name: 'System Admin',
      email: 'admin@noclash.edu',
      password: 'AdminPass123!',
      role: 'admin',
    });

    console.log('Seeding 10 demo faculty accounts...');
    const demoFaculty = [
      {
        facultyId: 'FAC101',
        name: 'Dr. Alan Turing',
        department: 'Computer Science',
        designation: 'Professor',
        experience: 15,
        subjectsHandling: ['Data Structures', 'Theory of Computation', 'Discrete Mathematics'],
        email: 'faculty1@noclash.edu',
        phone: '9876543210'
      },
      {
        facultyId: 'FAC102',
        name: 'Grace Hopper',
        department: 'Computer Science',
        designation: 'Associate Professor',
        experience: 12,
        subjectsHandling: ['Compiler Design', 'Operating Systems', 'Computer Networks'],
        email: 'faculty2@noclash.edu',
        phone: '9876543211'
      },
      {
        facultyId: 'FAC103',
        name: 'Donald Knuth',
        department: 'Computer Science',
        designation: 'Professor',
        experience: 20,
        subjectsHandling: ['Analysis of Algorithms', 'Concrete Mathematics'],
        email: 'faculty3@noclash.edu',
        phone: '9876543212'
      },
      {
        facultyId: 'FAC104',
        name: 'Ada Lovelace',
        department: 'Computer Science',
        designation: 'Assistant Professor',
        experience: 5,
        subjectsHandling: ['Computer Architecture', 'Object Oriented Programming'],
        email: 'faculty4@noclash.edu',
        phone: '9876543213'
      },
      {
        facultyId: 'FAC105',
        name: 'Claude Shannon',
        department: 'Electronics & Communication',
        designation: 'Professor',
        experience: 18,
        subjectsHandling: ['Information Theory & Coding', 'Digital Signal Processing'],
        email: 'faculty5@noclash.edu',
        phone: '9876543214'
      },
      {
        facultyId: 'FAC106',
        name: 'Nikola Tesla',
        department: 'Electronics & Communication',
        designation: 'Associate Professor',
        experience: 10,
        subjectsHandling: ['Electromagnetic Fields', 'Power Electronics', 'Electrical Machines'],
        email: 'faculty6@noclash.edu',
        phone: '9876543215'
      },
      {
        facultyId: 'FAC107',
        name: 'Marie Curie',
        department: 'Mechanical Engineering',
        designation: 'Professor',
        experience: 14,
        subjectsHandling: ['Thermodynamics', 'Fluid Mechanics', 'Nuclear Engineering'],
        email: 'faculty7@noclash.edu',
        phone: '9876543216'
      },
      {
        facultyId: 'FAC108',
        name: 'Richard Feynman',
        department: 'Mechanical Engineering',
        designation: 'Associate Professor',
        experience: 9,
        subjectsHandling: ['Quantum Physics', 'Statistical Mechanics', 'Dynamics'],
        email: 'faculty8@noclash.edu',
        phone: '9876543217'
      },
      {
        facultyId: 'FAC109',
        name: 'Leonardo da Vinci',
        department: 'Civil Engineering',
        designation: 'Professor',
        experience: 25,
        subjectsHandling: ['Structural Analysis', 'Fluid Dynamics', 'Architecture Design'],
        email: 'faculty9@noclash.edu',
        phone: '9876543218'
      },
      {
        facultyId: 'FAC110',
        name: 'Albert Einstein',
        department: 'Civil Engineering',
        designation: 'Assistant Professor',
        experience: 4,
        subjectsHandling: ['Engineering Physics', 'Fluid Mechanics'],
        email: 'faculty10@noclash.edu',
        phone: '9876543219'
      }
    ];

    for (const f of demoFaculty) {
      let password = 'Welcome@123';
      if (f.facultyId === 'FAC101') password = 'FacultyPass1!';
      if (f.facultyId === 'FAC102') password = 'FacultyPass2!';

      const user = await User.create({
        name: f.name,
        email: f.email,
        password: password,
        role: 'faculty'
      });

      await Faculty.create({
        userId: user._id,
        facultyId: f.facultyId,
        name: f.name,
        department: f.department,
        designation: f.designation,
        experience: f.experience,
        subjectsHandling: f.subjectsHandling,
        email: f.email,
        phone: f.phone
      });
    }

    console.log('Seeding 7 demo exams...');
    const demoExams = [
      {
        subject: 'Data Structures & Algorithms',
        semester: 'Semester 3',
        date: new Date('2026-10-12'),
        time: '09:30 AM',
        duration: 3,
        department: 'Computer Science',
        numberOfStudents: 60
      },
      {
        subject: 'Introduction to Artificial Intelligence',
        semester: 'Semester 7',
        date: new Date('2026-10-15'),
        time: '01:30 PM',
        duration: 3,
        department: 'Computer Science',
        numberOfStudents: 45
      },
      {
        subject: 'Signal Processing & Communication',
        semester: 'Semester 5',
        date: new Date('2026-10-13'),
        time: '09:30 AM',
        duration: 3,
        department: 'Electronics & Communication',
        numberOfStudents: 50
      },
      {
        subject: 'Thermodynamics & Kinetics',
        semester: 'Semester 3',
        date: new Date('2026-10-14'),
        time: '01:30 PM',
        duration: 3,
        department: 'Mechanical Engineering',
        numberOfStudents: 40
      },
      {
        subject: 'Structural Engineering & Mechanics',
        semester: 'Semester 5',
        date: new Date('2026-10-16'),
        time: '09:30 AM',
        duration: 3,
        department: 'Civil Engineering',
        numberOfStudents: 35
      },
      {
        subject: 'Database Management Systems',
        semester: 'Semester 5',
        date: new Date('2026-10-12'),
        time: '01:30 PM',
        duration: 3,
        department: 'Computer Science',
        numberOfStudents: 60
      },
      {
        subject: 'Electromagnetics & Waves',
        semester: 'Semester 3',
        date: new Date('2026-10-14'),
        time: '09:30 AM',
        duration: 3,
        department: 'Electronics & Communication',
        numberOfStudents: 55
      }
    ];

    await Exam.create(demoExams);

    console.log('Seeding 11 demo rooms...');
    const demoRooms = [
      { roomNumber: 'LH-101', capacity: 30, building: 'Main Building', floor: 1, availability: true },
      { roomNumber: 'LH-102', capacity: 30, building: 'Main Building', floor: 1, availability: true },
      { roomNumber: 'LH-201', capacity: 40, building: 'Main Building', floor: 2, availability: true },
      { roomNumber: 'LH-202', capacity: 40, building: 'Main Building', floor: 2, availability: true },
      { roomNumber: 'LH-301', capacity: 60, building: 'Main Building', floor: 3, availability: true },
      { roomNumber: 'SC-101', capacity: 35, building: 'Science Block', floor: 1, availability: true },
      { roomNumber: 'SC-102', capacity: 45, building: 'Science Block', floor: 1, availability: true },
      { roomNumber: 'SC-201', capacity: 50, building: 'Science Block', floor: 2, availability: true },
      { roomNumber: 'NT-101', capacity: 100, building: 'Newton Hall', floor: 1, availability: true },
      { roomNumber: 'NT-201', capacity: 80, building: 'Newton Hall', floor: 2, availability: true },
      { roomNumber: 'NT-301', capacity: 120, building: 'Newton Hall', floor: 3, availability: false }
    ];

    await Room.create(demoRooms);

    // Fetch users for leaves seeding
    const turingUser = await User.findOne({ email: 'faculty1@noclash.edu' });
    const hopperUser = await User.findOne({ email: 'faculty2@noclash.edu' });
    const knuthUser = await User.findOne({ email: 'faculty3@noclash.edu' });

    console.log('Seeding 3 demo leaves...');
    const demoLeaves = [
      {
        facultyId: turingUser._id,
        facultyName: turingUser.name,
        leaveDate: new Date('2026-10-12'),
        reason: 'Medical checkup and personal work.',
        status: 'Approved'
      },
      {
        facultyId: hopperUser._id,
        facultyName: hopperUser.name,
        leaveDate: new Date('2026-10-26'),
        reason: 'Attending international computer science conference.',
        status: 'Approved'
      },
      {
        facultyId: knuthUser._id,
        facultyName: knuthUser.name,
        leaveDate: new Date('2026-10-27'),
        reason: 'Family emergency, urgent travel required.',
        status: 'Rejected'
      }
    ];

    await Leave.create(demoLeaves);

    console.log('Pre-populating conflicting assignments for decision engine...');
    // Find rooms and exams to establish conflicts
    const examDSA = await Exam.findOne({ subject: 'Data Structures & Algorithms' });
    const examDBMS = await Exam.findOne({ subject: 'Database Management Systems' });
    const roomLH101 = await Room.findOne({ roomNumber: 'LH-101' });

    if (examDSA && examDBMS && roomLH101) {
      // 1. Assign Data Structures & Algorithms (Oct 12 Morning, 60 students) to Turing and Room LH-101 (Capacity 30)
      examDSA.invigilatorId = turingUser._id;
      examDSA.invigilatorName = turingUser.name;
      examDSA.roomId = roomLH101._id;
      examDSA.roomNumber = roomLH101.roomNumber;
      await examDSA.save();

      // 2. Assign Database Management Systems (also on Oct 12) to Turing and Room LH-101
      // Change its time to 09:30 AM (overlapping with DSA) to trigger double booking and time clash
      examDBMS.time = '09:30 AM';
      examDBMS.invigilatorId = turingUser._id;
      examDBMS.invigilatorName = turingUser.name;
      examDBMS.roomId = roomLH101._id;
      examDBMS.roomNumber = roomLH101.roomNumber;
      await examDBMS.save();
    }

    console.log('Seeding complete. 10 Faculty profiles, 7 Exams, 11 Rooms, and 3 Leaves successfully seeded.');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

module.exports = seedDatabase;
