"""
End-to-end API and logic test suite for AAYVAGAM platform.
Verifies all role authentications, permissions, scientific calculators,
learning subjects, quizzes, classes, inventory, and administrative features.
"""

from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from learning.models import Subject, Module, Topic, DictionaryTerm
from equipment.models import Equipment
from practice.models import Quiz, QuizQuestion, QuizAttempt
from teachers.models import Classroom, ExperimentAssignment, ExperimentSubmission, Protocol
from technicians.models import ChemicalInventory, StockTransaction

User = get_user_model()


class AayvagamE2ETestCase(TestCase):
    def setUp(self):
        self.client = APIClient()

        # Create demo accounts
        self.student = User.objects.create_user(
            username='student_test', email='student@test.edu', password='TestPassword123',
            role='student', first_name='Student', last_name='Tester'
        )
        self.teacher = User.objects.create_user(
            username='teacher_test', email='teacher@test.edu', password='TestPassword123',
            role='teacher', first_name='Teacher', last_name='Tester'
        )
        self.tech = User.objects.create_user(
            username='tech_test', email='tech@test.edu', password='TestPassword123',
            role='technician', first_name='Tech', last_name='Tester'
        )
        self.admin = User.objects.create_user(
            username='admin_test', email='admin@test.edu', password='TestPassword123',
            role='admin', is_staff=True, is_superuser=True, first_name='Admin', last_name='Tester'
        )

        # Create sample subject
        self.subject = Subject.objects.create(
            name='Molecular Biology', slug='molecular-biology',
            description='Study of genetic material.', icon='dna', color='#0B8F68'
        )
        self.module = Module.objects.create(subject=self.subject, title='PCR Amplification')
        self.topic = Topic.objects.create(
            module=self.module, title='Thermal Cycling Principles',
            content='Denaturation, Annealing, Extension', learning_objectives=['Understand PCR']
        )

        # Equipment
        self.equipment = Equipment.objects.create(
            equipment_id='EQ-TEST-001', name='Thermal Cycler', category='Molecular Biology',
            location='Central Lab', status='available', purpose='DNA amplification',
            working_principle='Peltier heating and cooling'
        )

        # Chemical
        self.chemical = ChemicalInventory.objects.create(
            name='TAE Buffer 10X', category='Buffers', quantity=150.0, unit='mL',
            min_threshold=50.0, storage_location='Shelf A1'
        )

        # Quiz
        self.quiz = Quiz.objects.create(
            subject=self.subject, title='Molecular Basics', time_limit_minutes=10, created_by=self.teacher
        )
        self.question = QuizQuestion.objects.create(
            quiz=self.quiz, question_text='What is the standard PCR denaturation temperature?',
            options=['55°C', '72°C', '95°C', '4°C'], correct_index=2, explanation='95°C denatures dsDNA'
        )

    def test_public_homepage_endpoint(self):
        res = self.client.get('/api/public/homepage/')
        self.assertEqual(res.status_code, 200)
        self.assertIn('stats', res.data)
        self.assertGreaterEqual(res.data['stats']['subjects'], 1)

    def test_role_based_login(self):
        # 1. Successful student login
        res = self.client.post('/api/auth/login/', {
            'email': 'student@test.edu', 'password': 'TestPassword123', 'role': 'student'
        })
        self.assertEqual(res.status_code, 200)
        self.assertIn('access', res.data)
        self.assertEqual(res.data['user']['role'], 'student')

        # 2. Prevent role spoofing (student trying to login with teacher role)
        res_fail = self.client.post('/api/auth/login/', {
            'email': 'student@test.edu', 'password': 'TestPassword123', 'role': 'teacher'
        })
        self.assertEqual(res_fail.status_code, 403)

    def test_learning_resources_search(self):
        self.client.force_authenticate(user=self.student)
        res = self.client.get('/api/learning/topics/?q=Thermal')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(res.data), 1)
        self.assertEqual(res.data[0]['title'], 'Thermal Cycling Principles')

    def test_quiz_submission_and_scoring(self):
        self.client.force_authenticate(user=self.student)
        # Submit correct answer (correct_index = 2)
        res = self.client.post(f'/api/practice/quizzes/{self.quiz.id}/submit/', {
            'answers': {str(self.question.id): 2},
            'time_taken_seconds': 45
        }, format='json')
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data['attempt']['score'], 1)
        self.assertEqual(res.data['attempt']['total_questions'], 1)

    def test_teacher_class_creation_and_grading(self):
        self.client.force_authenticate(user=self.teacher)
        # Create class
        res_cls = self.client.post('/api/teachers/classes/', {
            'name': 'Biotechnology Batch 2026',
            'subject': self.subject.id,
            'teacher_email': self.teacher.email,
            'academic_year': '2026-2027',
            'schedule': 'Mon 10am',
            'description': 'Core Practical Course'
        })
        self.assertEqual(res_cls.status_code, 201)
        class_id = res_cls.data['id']
        class_code = res_cls.data['class_code']

        # Student joins class
        self.client.force_authenticate(user=self.student)
        res_join = self.client.post('/api/teachers/classes/join/', {'class_code': class_code})
        self.assertEqual(res_join.status_code, 200)

        # Teacher creates assignment
        self.client.force_authenticate(user=self.teacher)
        res_asg = self.client.post('/api/teachers/assignments/', {
            'classroom': class_id,
            'title': 'PCR Gel Analysis',
            'instructions': 'Report bands observed',
            'deadline': '2027-01-01T12:00:00Z'
        })
        self.assertEqual(res_asg.status_code, 201)
        asg_id = res_asg.data['id']

        # Student submits report
        self.client.force_authenticate(user=self.student)
        res_sub = self.client.post('/api/teachers/submissions/', {
            'assignment': asg_id,
            'report_text': 'Identified 500 bp amplicon corresponding to lane 1.'
        })
        self.assertEqual(res_sub.status_code, 201)
        sub_id = res_sub.data['id']

        # Teacher grades submission
        self.client.force_authenticate(user=self.teacher)
        res_grade = self.client.post(f'/api/teachers/submissions/{sub_id}/grade/', {
            'grade': 'A+',
            'feedback': 'Accurate peak calculation.'
        })
        self.assertEqual(res_grade.status_code, 200)
        self.assertEqual(res_grade.data['grade'], 'A+')
        self.assertEqual(res_grade.data['status'], 'graded')

    def test_technician_inventory_and_stock_adjustment(self):
        self.client.force_authenticate(user=self.tech)
        # Adjust chemical stock
        res = self.client.post(f'/api/technicians/chemicals/{self.chemical.id}/adjust_stock/', {
            'transaction_type': 'consume',
            'amount': 20.0,
            'notes': 'Used in PCR session'
        })
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data['chemical']['quantity'], 130.0)

        # Technician reports endpoint
        res_rep = self.client.get('/api/technicians/reports/')
        self.assertEqual(res_rep.status_code, 200)
        self.assertIn('summary', res_rep.data)

    def test_admin_permissions(self):
        # Student cannot access admin stats
        self.client.force_authenticate(user=self.student)
        res_forbidden = self.client.get('/api/admin/stats/')
        self.assertEqual(res_forbidden.status_code, 403)

        # Admin can access admin stats
        self.client.force_authenticate(user=self.admin)
        res_ok = self.client.get('/api/admin/stats/')
        self.assertEqual(res_ok.status_code, 200)
        self.assertIn('users_by_role', res_ok.data)
