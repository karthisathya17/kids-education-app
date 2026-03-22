import sqlite3
import os
from contextlib import contextmanager

DB_PATH = os.getenv("DATABASE_PATH", "kids_education.db")


def get_db_path():
    return DB_PATH


def get_connection():
    conn = sqlite3.connect(get_db_path())
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


@contextmanager
def get_db():
    conn = get_connection()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db():
    with get_db() as conn:
        conn.executescript("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                name TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'parent',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS child_profiles (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                parent_id INTEGER NOT NULL,
                name TEXT NOT NULL,
                age INTEGER NOT NULL,
                avatar TEXT DEFAULT 'bear',
                grade_level TEXT DEFAULT 'pre-k',
                total_stars INTEGER DEFAULT 0,
                total_points INTEGER DEFAULT 0,
                current_level INTEGER DEFAULT 1,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (parent_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS subjects (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                description TEXT,
                icon TEXT,
                color TEXT DEFAULT '#4F46E5',
                order_index INTEGER DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS lessons (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                subject_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                description TEXT,
                content TEXT,
                difficulty TEXT DEFAULT 'beginner',
                order_index INTEGER DEFAULT 0,
                points_reward INTEGER DEFAULT 10,
                stars_reward INTEGER DEFAULT 1,
                estimated_minutes INTEGER DEFAULT 5,
                lesson_type TEXT DEFAULT 'reading',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS questions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                lesson_id INTEGER NOT NULL,
                question_text TEXT NOT NULL,
                question_type TEXT DEFAULT 'multiple_choice',
                options TEXT,
                correct_answer TEXT NOT NULL,
                explanation TEXT,
                order_index INTEGER DEFAULT 0,
                FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS lesson_progress (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                child_id INTEGER NOT NULL,
                lesson_id INTEGER NOT NULL,
                status TEXT DEFAULT 'not_started',
                score INTEGER DEFAULT 0,
                stars_earned INTEGER DEFAULT 0,
                points_earned INTEGER DEFAULT 0,
                attempts INTEGER DEFAULT 0,
                completed_at TIMESTAMP,
                started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (child_id) REFERENCES child_profiles(id) ON DELETE CASCADE,
                FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
                UNIQUE(child_id, lesson_id)
            );

            CREATE TABLE IF NOT EXISTS achievements (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                description TEXT,
                icon TEXT,
                requirement_type TEXT NOT NULL,
                requirement_value INTEGER NOT NULL,
                points_reward INTEGER DEFAULT 50
            );

            CREATE TABLE IF NOT EXISTS child_achievements (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                child_id INTEGER NOT NULL,
                achievement_id INTEGER NOT NULL,
                earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (child_id) REFERENCES child_profiles(id) ON DELETE CASCADE,
                FOREIGN KEY (achievement_id) REFERENCES achievements(id) ON DELETE CASCADE,
                UNIQUE(child_id, achievement_id)
            );

            CREATE TABLE IF NOT EXISTS daily_streaks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                child_id INTEGER NOT NULL,
                date TEXT NOT NULL,
                lessons_completed INTEGER DEFAULT 0,
                points_earned INTEGER DEFAULT 0,
                FOREIGN KEY (child_id) REFERENCES child_profiles(id) ON DELETE CASCADE,
                UNIQUE(child_id, date)
            );
        """)


def seed_data():
    with get_db() as conn:
        # Check if data already exists
        count = conn.execute("SELECT COUNT(*) FROM subjects").fetchone()[0]
        if count > 0:
            return

        # Seed subjects
        subjects = [
            ("Reading", "Learn letters, words, and stories", "book-open", "#EF4444", 1),
            ("Math", "Numbers, counting, and basic math", "calculator", "#3B82F6", 2),
            ("Science", "Explore the world around you", "flask-conical", "#10B981", 3),
            ("Art & Music", "Express yourself creatively", "palette", "#F59E0B", 4),
            ("Social Skills", "Learn about people and places", "users", "#8B5CF6", 5),
        ]
        conn.executemany(
            "INSERT INTO subjects (name, description, icon, color, order_index) VALUES (?, ?, ?, ?, ?)",
            subjects
        )

        # Seed lessons for Reading
        reading_lessons = [
            (1, "The Alphabet Song", "Learn all 26 letters with a fun song!", '{"type": "interactive", "content": "Sing along with the alphabet! A-B-C-D-E-F-G, H-I-J-K-L-M-N-O-P, Q-R-S-T-U-V, W-X-Y and Z. Now I know my ABCs, next time won\'t you sing with me?"}', "beginner", 1, 10, 1, 3, "interactive"),
            (1, "Letter Sounds", "Learn what sounds each letter makes", '{"type": "reading", "content": "Every letter has a special sound! A says aaa like in Apple. B says buh like in Ball. C says kuh like in Cat. Can you practice these sounds?"}', "beginner", 2, 15, 1, 5, "reading"),
            (1, "My First Words", "Read simple three-letter words", '{"type": "reading", "content": "Let\'s read some words! CAT - a furry pet. DOG - a loyal friend. SUN - bright in the sky. Can you sound out each word?"}', "beginner", 3, 20, 2, 5, "reading"),
            (1, "Short Stories", "Read fun short stories", '{"type": "story", "content": "The Big Red Ball: Tom had a big red ball. He threw the ball to his dog, Max. Max caught the ball! Good boy, Max!"}', "intermediate", 4, 25, 2, 8, "story"),
            (1, "Rhyming Words", "Find words that sound alike", '{"type": "interactive", "content": "Words that rhyme sound the same at the end! Cat-Hat-Bat, Dog-Log-Fog, Sun-Fun-Run. Can you think of more rhyming words?"}', "beginner", 5, 15, 1, 5, "interactive"),
        ]

        # Seed lessons for Math
        math_lessons = [
            (2, "Counting 1-10", "Learn to count from 1 to 10", '{"type": "interactive", "content": "Let\'s count together! 1 one, 2 two, 3 three, 4 four, 5 five, 6 six, 7 seven, 8 eight, 9 nine, 10 ten! Great job!"}', "beginner", 1, 10, 1, 3, "interactive"),
            (2, "Shapes All Around", "Learn basic shapes", '{"type": "interactive", "content": "Look at these shapes! Circle - round like a ball. Square - four equal sides. Triangle - three sides. Rectangle - like a door. Can you find these shapes around you?"}', "beginner", 2, 15, 1, 5, "interactive"),
            (2, "Adding Fun", "Learn to add small numbers", '{"type": "practice", "content": "Adding means putting things together! 1 + 1 = 2, 2 + 1 = 3, 2 + 2 = 4. If you have 2 apples and get 1 more, you have 3 apples!"}', "intermediate", 3, 20, 2, 5, "practice"),
            (2, "Number Patterns", "Find patterns in numbers", '{"type": "interactive", "content": "Can you find the pattern? 2, 4, 6, _? The answer is 8! Each number goes up by 2. Try this: 1, 3, 5, _? The answer is 7!"}', "intermediate", 4, 25, 2, 8, "interactive"),
        ]

        # Seed lessons for Science
        science_lessons = [
            (3, "Animals and Their Homes", "Learn where animals live", '{"type": "reading", "content": "Animals live in different places! Birds live in nests up in trees. Fish live in water - rivers, lakes, and oceans. Bears live in caves. Rabbits live in burrows underground."}', "beginner", 1, 10, 1, 5, "reading"),
            (3, "The Weather", "Learn about different types of weather", '{"type": "interactive", "content": "What\'s the weather like today? Sunny - the sun is shining bright! Rainy - water falls from clouds. Snowy - white flakes fall from the sky. Windy - air blows all around!"}', "beginner", 2, 15, 1, 5, "interactive"),
            (3, "Plants and Seeds", "Learn how plants grow", '{"type": "reading", "content": "Plants start as tiny seeds! Put a seed in soil. Add water and sunlight. A sprout grows up. Leaves appear. Some plants even make flowers and fruit!"}', "beginner", 3, 15, 1, 5, "reading"),
        ]

        # Seed lessons for Art & Music
        art_lessons = [
            (4, "Colors of the Rainbow", "Learn primary and secondary colors", '{"type": "interactive", "content": "The rainbow has beautiful colors! Red, Orange, Yellow, Green, Blue, Indigo, Violet. Mix red and yellow to make orange! Mix blue and yellow to make green!"}', "beginner", 1, 10, 1, 3, "interactive"),
            (4, "Musical Instruments", "Learn about different instruments", '{"type": "reading", "content": "Music can be made with many instruments! Piano - press the keys. Guitar - strum the strings. Drums - hit the beat. Flute - blow gently. Which instrument do you like?"}', "beginner", 2, 15, 1, 5, "reading"),
        ]

        # Seed lessons for Social Skills
        social_lessons = [
            (5, "Being a Good Friend", "Learn how to be kind to others", '{"type": "reading", "content": "Good friends are kind! Say please and thank you. Share your toys. Take turns. Listen when others talk. Help when someone is sad. You are a great friend!"}', "beginner", 1, 10, 1, 5, "reading"),
            (5, "My Family", "Learn about family members", '{"type": "reading", "content": "Families come in all sizes! Some families are big, some are small. We have parents, grandparents, brothers, sisters, aunts, uncles, and cousins. Every family is special!"}', "beginner", 2, 15, 1, 5, "reading"),
        ]

        all_lessons = reading_lessons + math_lessons + science_lessons + art_lessons + social_lessons
        conn.executemany(
            "INSERT INTO lessons (subject_id, title, description, content, difficulty, order_index, points_reward, stars_reward, estimated_minutes, lesson_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            all_lessons
        )

        # Seed questions for some lessons
        questions = [
            # Alphabet Song questions
            (1, "How many letters are in the alphabet?", "multiple_choice", '["20", "24", "26", "30"]', "26", "The English alphabet has 26 letters!", 1),
            (1, "What is the first letter of the alphabet?", "multiple_choice", '["B", "A", "C", "Z"]', "A", "A is the first letter!", 2),
            # Letter Sounds questions
            (2, "What sound does the letter B make?", "multiple_choice", '["aaa", "buh", "cuh", "duh"]', "buh", "B says buh like in Ball!", 1),
            (2, "Which word starts with the letter C?", "multiple_choice", '["Dog", "Ball", "Cat", "Fish"]', "Cat", "Cat starts with C!", 2),
            # Counting questions
            (6, "What number comes after 5?", "multiple_choice", '["4", "6", "7", "3"]', "6", "6 comes right after 5!", 1),
            (6, "How many fingers do you have on one hand?", "multiple_choice", '["4", "3", "5", "6"]', "5", "You have 5 fingers on each hand!", 2),
            # Shapes questions
            (7, "How many sides does a triangle have?", "multiple_choice", '["2", "3", "4", "5"]', "3", "A triangle has 3 sides!", 1),
            (7, "Which shape is round?", "multiple_choice", '["Square", "Triangle", "Circle", "Rectangle"]', "Circle", "A circle is perfectly round!", 2),
        ]
        conn.executemany(
            "INSERT INTO questions (lesson_id, question_text, question_type, options, correct_answer, explanation, order_index) VALUES (?, ?, ?, ?, ?, ?, ?)",
            questions
        )

        # Seed achievements
        achievements = [
            ("First Steps", "Complete your first lesson", "baby", "lessons_completed", 1, 20),
            ("Bookworm", "Complete 5 lessons", "book-open", "lessons_completed", 5, 50),
            ("Super Scholar", "Complete 10 lessons", "graduation-cap", "lessons_completed", 10, 100),
            ("Star Collector", "Earn 10 stars", "star", "stars_earned", 10, 50),
            ("Point Master", "Earn 100 points", "trophy", "points_earned", 100, 75),
            ("Perfect Score", "Get 100% on a lesson", "target", "perfect_score", 1, 100),
            ("Streak Champion", "Complete lessons 3 days in a row", "flame", "daily_streak", 3, 150),
            ("Explorer", "Try all 5 subjects", "compass", "subjects_tried", 5, 100),
        ]
        conn.executemany(
            "INSERT INTO achievements (name, description, icon, requirement_type, requirement_value, points_reward) VALUES (?, ?, ?, ?, ?, ?)",
            achievements
        )
