<?php

namespace Database\Seeders;

use App\Models\AttendanceDraft;
use App\Models\AttendanceRecord;
use App\Models\RefreshToken;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\TeacherAttendance;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class InitialDataSeeder extends Seeder
{
    private const STUDENTS_PER_CLASS = 30;
    private const ATTENDANCE_MONTHS = 6;

    private const STUDENT_FIRST_NAMES = [
        'Alice', 'Bob', 'Charlie', 'Diana', 'Eve', 'Frank', 'Grace', 'Henry', 'Ivy', 'Jack',
        'Kate', 'Liam', 'Mia', 'Noah', 'Olivia', 'Peter', 'Quinn', 'Rachel', 'Sam', 'Tina',
        'Uma', 'Victor', 'Wendy', 'Xavier', 'Yara', 'Zack', 'Amy', 'Ben', 'Chloe', 'Daniel',
        'Emma', 'Felix', 'Gina', 'Hugo', 'Iris', 'James', 'Kelly', 'Leo', 'Maya', 'Nathan',
        'Oscar', 'Paula', 'Quincy', 'Ruby', 'Steve', 'Tara', 'Ulysses', 'Vera', 'Walter', 'Xena',
        'Yale', 'Zoe', 'Aaron', 'Beth', 'Carl', 'Donna', 'Eric', 'Fiona', 'Gary', 'Hannah',
        'Isla', 'Jonah', 'Keira', 'Luca', 'Mason', 'Nora', 'Owen', 'Piper', 'Reid', 'Sienna',
        'Theo', 'Umair', 'Valerie', 'Wyatt', 'Ximena', 'Yusuf', 'Zara', 'Aria', 'Blake', 'Cora',
    ];

    private const STUDENT_LAST_NAMES = [
        'Johnson', 'Williams', 'Brown', 'Davis', 'Miller', 'Wilson', 'Moore', 'Taylor', 'Anderson', 'Thomas',
        'Jackson', 'White', 'Harris', 'Martin', 'Thompson', 'Garcia', 'Martinez', 'Robinson', 'Clark', 'Rodriguez',
        'Lewis', 'Lee', 'Walker', 'Hall', 'Allen', 'Young', 'King', 'Wright', 'Lopez', 'Hill',
        'Scott', 'Green', 'Adams', 'Baker', 'Nelson', 'Carter', 'Mitchell', 'Perez', 'Roberts', 'Turner',
        'Phillips', 'Campbell', 'Parker', 'Evans', 'Edwards', 'Collins', 'Stewart', 'Sanchez', 'Morris', 'Rogers',
        'Reed', 'Cook', 'Morgan', 'Bell', 'Murphy', 'Bailey', 'Rivera', 'Cooper', 'Richardson', 'Cox',
        'Bryant', 'Diaz', 'Fisher', 'Gonzalez', 'Harper', 'Jenkins', 'Khan', 'Lawson', 'Mehta', 'Nguyen',
        'Olsen', 'Patel', 'Quinn', 'Reyes', 'Singh', 'Tariq', 'Usman', 'Vasquez', 'West', 'Yadav',
    ];

    private const CLASS_DEFINITIONS = [
        ['name' => 'Play Group', 'grade_level' => 'Play Group'],
        ['name' => 'Nursery', 'grade_level' => 'Nursery'],
        ['name' => 'Katchi', 'grade_level' => 'Katchi'],
        ['name' => 'KG', 'grade_level' => 'KG'],
        ['name' => 'Prep', 'grade_level' => 'Prep'],
        ['name' => 'Grade 1', 'grade_level' => 'Grade 1'],
        ['name' => 'Grade 2', 'grade_level' => 'Grade 2'],
        ['name' => 'Grade 3', 'grade_level' => 'Grade 3'],
        ['name' => 'Grade 4', 'grade_level' => 'Grade 4'],
        ['name' => 'Grade 5', 'grade_level' => 'Grade 5'],
        ['name' => 'Grade 6', 'grade_level' => 'Grade 6'],
        ['name' => 'Grade 7', 'grade_level' => 'Grade 7'],
        ['name' => 'Grade 8', 'grade_level' => 'Grade 8'],
        ['name' => 'Grade 9', 'grade_level' => 'Grade 9'],
        ['name' => 'Grade 10', 'grade_level' => 'Grade 10'],
    ];

    private const TEACHER_PROFILES = [
        ['first_name' => 'Aisha', 'last_name' => 'Rahman'],
        ['first_name' => 'Bilal', 'last_name' => 'Hassan'],
        ['first_name' => 'Celine', 'last_name' => 'Arif'],
        ['first_name' => 'Danish', 'last_name' => 'Qureshi'],
        ['first_name' => 'Elena', 'last_name' => 'Farooq'],
        ['first_name' => 'Fahad', 'last_name' => 'Iqbal'],
        ['first_name' => 'Ghazal', 'last_name' => 'Saleem'],
        ['first_name' => 'Hassan', 'last_name' => 'Javed'],
        ['first_name' => 'Iman', 'last_name' => 'Sheikh'],
        ['first_name' => 'Jibran', 'last_name' => 'Aziz'],
        ['first_name' => 'Kiran', 'last_name' => 'Latif'],
        ['first_name' => 'Laiba', 'last_name' => 'Sohail'],
        ['first_name' => 'Musa', 'last_name' => 'Anwar'],
        ['first_name' => 'Nida', 'last_name' => 'Shah'],
        ['first_name' => 'Omar', 'last_name' => 'Yousaf'],
    ];

    private const STUDENT_STATUS_POOL = [
        'PRESENT', 'PRESENT', 'PRESENT', 'PRESENT', 'PRESENT', 'PRESENT', 'PRESENT', 'PRESENT',
        'ABSENT', 'LATE', 'LEAVE',
    ];

    private const TEACHER_STATUS_POOL = [
        'PRESENT', 'PRESENT', 'PRESENT', 'PRESENT', 'PRESENT', 'PRESENT', 'PRESENT', 'PRESENT', 'ABSENT', 'LEAVE',
    ];

    public function run(): void
    {
        DB::transaction(function () {
            $this->resetTables();

            $admin = User::create([
                'email' => 'admin@school.com',
                'password' => 'admin123',
                'first_name' => 'Admin',
                'last_name' => 'User',
                'role' => 'ADMIN',
            ]);

            $teacherPassword = 'teacher123';
            $teachers = collect();
            $classes = collect();

            foreach (self::CLASS_DEFINITIONS as $index => $definition) {
                $profile = self::TEACHER_PROFILES[$index];
                $slug = Str::slug($definition['name']);
                $email = ($slug ?: 'class').'-teacher@school.com';

                $teacher = User::create([
                    'email' => $email,
                    'password' => $teacherPassword,
                    'first_name' => $profile['first_name'],
                    'last_name' => $profile['last_name'],
                    'role' => 'TEACHER',
                ]);

                $teachers->push($teacher);

                $class = SchoolClass::create([
                    'name' => $definition['name'],
                    'grade_level' => $definition['grade_level'],
                    'teacher_id' => $teacher->id,
                ]);

                $classes->push($class);
            }

            $students = $this->seedStudents($classes);
            $this->seedAttendance($classes, $teachers, $students);
        });
    }

    private function resetTables(): void
    {
        AttendanceDraft::query()->delete();
        AttendanceRecord::query()->delete();
        TeacherAttendance::query()->delete();
        RefreshToken::query()->delete();
        Student::query()->delete();
        SchoolClass::query()->delete();
        User::query()->delete();
    }

    private function seedStudents($classes)
    {
        $students = collect();
        $firstNames = self::STUDENT_FIRST_NAMES;
        $lastNames = self::STUDENT_LAST_NAMES;
        $firstCount = count($firstNames);
        $lastCount = count($lastNames);

        foreach ($classes as $classIndex => $class) {
            for ($idx = 0; $idx < self::STUDENTS_PER_CLASS; $idx += 1) {
                $globalIndex = $classIndex * self::STUDENTS_PER_CLASS + $idx;
                $firstName = $firstNames[$globalIndex % $firstCount];
                $lastName = $lastNames[($globalIndex * 3 + $idx) % $lastCount];

                $students->push(Student::create([
                    'first_name' => $firstName,
                    'last_name' => $lastName,
                    'class_id' => $class->id,
                    'roll_number' => str_pad((string) ($idx + 1), 2, '0', STR_PAD_LEFT),
                ]));
            }
        }

        return $students;
    }

    private function seedAttendance($classes, $teachers, $students): void
    {
        $classTeacherMap = $classes->mapWithKeys(fn ($class) => [$class->id => $class->teacher_id]);
        $today = Carbon::today();
        $startDate = $today->copy()->subMonths(self::ATTENDANCE_MONTHS);
        $days = [];

        for ($cursor = $startDate->copy(); $cursor->lte($today); $cursor->addDay()) {
            if ($cursor->isWeekend()) {
                continue;
            }
            $days[] = $cursor->copy();
        }

        foreach ($days as $date) {
            $recordedAt = $date->copy()->setTime(9, 0);
            $timestamp = now();

            $studentRows = [];
            foreach ($students as $student) {
                $studentRows[] = [
                    'id' => Str::uuid()->toString(),
                    'student_id' => $student->id,
                    'class_id' => $student->class_id,
                    'status' => Arr::random(self::STUDENT_STATUS_POOL),
                    'recorded_by' => $classTeacherMap[$student->class_id],
                    'recorded_at' => $recordedAt,
                    'date' => $date->toDateString(),
                    'created_at' => $timestamp,
                    'updated_at' => $timestamp,
                ];
            }
            AttendanceRecord::insert($studentRows);

            $teacherRows = [];
            foreach ($teachers as $teacher) {
                $teacherRows[] = [
                    'id' => Str::uuid()->toString(),
                    'teacher_id' => $teacher->id,
                    'status' => Arr::random(self::TEACHER_STATUS_POOL),
                    'date' => $date->toDateString(),
                    'created_at' => $timestamp,
                    'updated_at' => $timestamp,
                ];
            }
            TeacherAttendance::insert($teacherRows);
        }
    }
}
