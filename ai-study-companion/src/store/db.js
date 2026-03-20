export const MOCK_QUESTIONS = [
    // Integration
    {
        id: 'i1', subject: 'Math', topic: 'Integration', difficulty: 'Easy',
        question: 'Integrate: ∫ x dx',
        options: null, correctAnswer: 'x^2/2',
        explanation: 'The power rule for integration states ∫ x^n dx = (x^(n+1))/(n+1). For n=1, it is x^2/2.',
        hint: 'Use the power rule.'
    },
    {
        id: 'i2', subject: 'Math', topic: 'Integration', difficulty: 'Medium',
        question: 'Integrate: ∫ sin(x) dx',
        options: null, correctAnswer: '-cos(x)',
        explanation: 'The derivative of cos(x) is -sin(x), so the antiderivative of sin(x) is -cos(x).',
        hint: 'Which trigonometric function has sin(x) as its derivative?'
    },
    {
        id: 'i3', subject: 'Math', topic: 'Integration', difficulty: 'Hard',
        question: 'Integrate: ∫ e^(2x) dx',
        options: null, correctAnswer: 'e^(2x)/2',
        explanation: 'Using substitution u = 2x, du/dx = 2 -> dx = du/2. So we integrate (1/2) e^u du.',
        hint: 'Remember the chain rule in reverse (u-substitution).'
    },

    // Algebra
    {
        id: 'a1', subject: 'Math', topic: 'Algebra', difficulty: 'Easy',
        question: 'Solve for x: 2x = 10',
        options: null, correctAnswer: '5',
        explanation: 'Divide both sides by 2.',
        hint: 'What do you multiply 2 by to get 10?'
    },
    {
        id: 'a2', subject: 'Math', topic: 'Algebra', difficulty: 'Medium',
        question: 'Solve for x: x^2 - 4 = 0',
        options: null, correctAnswer: '2, -2',
        explanation: 'x^2 = 4, so x can be 2 or -2.',
        hint: 'Factor as a difference of squares.'
    },
    {
        id: 'a3', subject: 'Math', topic: 'Algebra', difficulty: 'Hard',
        question: 'Solve for x: 3x^2 - 12x + 9 = 0',
        options: null, correctAnswer: '1, 3',
        explanation: 'Divide by 3: x^2 - 4x + 3 = 0. Factor: (x-1)(x-3) = 0.',
        hint: 'Divide by the common factor first, then factor the quadratic.'
    },

    // Physics - Kinematics
    {
        id: 'k1', subject: 'Physics', topic: 'Kinematics', difficulty: 'Easy',
        question: 'Formula for average velocity?',
        options: null, correctAnswer: 'd/t',
        explanation: 'Velocity is displacement divided by time.',
        hint: 'Think about how speed is calculated.'
    },
    {
        id: 'k2', subject: 'Physics', topic: 'Kinematics', difficulty: 'Medium',
        question: 'What is the acceleration due to gravity on Earth (in m/s^2) rounded to one decimal place?',
        options: null, correctAnswer: '9.8',
        explanation: 'Standard gravity is approximately 9.8 m/s^2.',
        hint: 'It is a constant close to 10.'
    },
    {
        id: 'k3', subject: 'Physics', topic: 'Kinematics', difficulty: 'Hard',
        question: 'A car accelerates from rest at 2 m/s^2 for 5 seconds. What is the final velocity? (in m/s)',
        options: null, correctAnswer: '10',
        explanation: 'v = u + at = 0 + (2)(5) = 10 m/s.',
        hint: 'Use the first equation of motion: v = u + at.'
    }
];
