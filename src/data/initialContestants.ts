// src/data/initialContestants.ts
import { Contestant } from '@/types/game';

export const INITIAL_CONTESTANTS: Contestant[] = [
  // GROUP 1 (Guests 01 - 06)
  {
    id: 'GUEST-01',
    name: 'Arjun Sharma',
    access_code: 'KB-KA54-ZYAZ',
    group: 1,
    assigned_set: 1,
    status: 'ELIGIBLE_FOR_FFF',
    score: 0,
    questions_completed: 0,
    lifelines_used: { fifty_fifty: false, phone_friend: false },
    answers_history: []
  },
  {
    id: 'GUEST-02',
    name: 'Priya Mukherjee',
    access_code: 'KB-S3KR-V4QN',
    group: 1,
    assigned_set: 2,
    status: 'ELIGIBLE_FOR_FFF',
    score: 0,
    questions_completed: 0,
    lifelines_used: { fifty_fifty: false, phone_friend: false },
    answers_history: []
  },
  {
    id: 'GUEST-03',
    name: 'Rohan Deshmukh',
    access_code: 'KB-HZKK-BR8H',
    group: 1,
    assigned_set: 3,
    status: 'ELIGIBLE_FOR_FFF',
    score: 0,
    questions_completed: 0,
    lifelines_used: { fifty_fifty: false, phone_friend: false },
    answers_history: []
  },
  {
    id: 'GUEST-04',
    name: 'Ananya Iyer',
    access_code: 'KB-YZYH-V3DY',
    group: 1,
    assigned_set: 4,
    status: 'ELIGIBLE_FOR_FFF',
    score: 0,
    questions_completed: 0,
    lifelines_used: { fifty_fifty: false, phone_friend: false },
    answers_history: []
  },
  {
    id: 'GUEST-05',
    name: 'Vikramaditya Verma',
    access_code: 'KB-92PE-YTPJ',
    group: 1,
    assigned_set: 5,
    status: 'ELIGIBLE_FOR_FFF',
    score: 0,
    questions_completed: 0,
    lifelines_used: { fifty_fifty: false, phone_friend: false },
    answers_history: []
  },
  {
    id: 'GUEST-06',
    name: 'Deepika Nair',
    access_code: 'KB-RE9S-BACX',
    group: 1,
    assigned_set: 6,
    status: 'ELIGIBLE_FOR_FFF',
    score: 0,
    questions_completed: 0,
    lifelines_used: { fifty_fifty: false, phone_friend: false },
    answers_history: []
  },

  // GROUP 2 (Guests 07 - 12)
  {
    id: 'GUEST-07',
    name: 'Kabir Patel',
    access_code: 'KB-PJY3-4ZLL',
    group: 2,
    assigned_set: 7,
    status: 'WAITING_GROUP',
    score: 0,
    questions_completed: 0,
    lifelines_used: { fifty_fifty: false, phone_friend: false },
    answers_history: []
  },
  {
    id: 'GUEST-08',
    name: 'Sneha Reddy',
    access_code: 'KB-2LEB-EMKW',
    group: 2,
    assigned_set: 8,
    status: 'WAITING_GROUP',
    score: 0,
    questions_completed: 0,
    lifelines_used: { fifty_fifty: false, phone_friend: false },
    answers_history: []
  },
  {
    id: 'GUEST-09',
    name: 'Farhan Akhtar Qureshi',
    access_code: 'KB-KXW4-KT2D',
    group: 2,
    assigned_set: 9,
    status: 'WAITING_GROUP',
    score: 0,
    questions_completed: 0,
    lifelines_used: { fifty_fifty: false, phone_friend: false },
    answers_history: []
  },
  {
    id: 'GUEST-10',
    name: 'Meera Chawla',
    access_code: 'KB-V87T-NBA5',
    group: 2,
    assigned_set: 10,
    status: 'WAITING_GROUP',
    score: 0,
    questions_completed: 0,
    lifelines_used: { fifty_fifty: false, phone_friend: false },
    answers_history: []
  },
  {
    id: 'GUEST-11',
    name: 'Siddharth Sengupta',
    access_code: 'KB-UBBM-2JZ3',
    group: 2,
    assigned_set: 11,
    status: 'WAITING_GROUP',
    score: 0,
    questions_completed: 0,
    lifelines_used: { fifty_fifty: false, phone_friend: false },
    answers_history: []
  },
  {
    id: 'GUEST-12',
    name: 'Kavita Menon',
    access_code: 'KB-X9U6-Q5VM',
    group: 2,
    assigned_set: 12,
    status: 'WAITING_GROUP',
    score: 0,
    questions_completed: 0,
    lifelines_used: { fifty_fifty: false, phone_friend: false },
    answers_history: []
  },

  // GROUP 3 (Guests 13 - 18)
  {
    id: 'GUEST-13',
    name: 'Manish Rawat',
    access_code: 'KB-S4S9-DPQC',
    group: 3,
    assigned_set: 13,
    status: 'WAITING_GROUP',
    score: 0,
    questions_completed: 0,
    lifelines_used: { fifty_fifty: false, phone_friend: false },
    answers_history: []
  },
  {
    id: 'GUEST-14',
    name: 'Tanvi Agarwal',
    access_code: 'KB-7TYU-JUJP',
    group: 3,
    assigned_set: 14,
    status: 'WAITING_GROUP',
    score: 0,
    questions_completed: 0,
    lifelines_used: { fifty_fifty: false, phone_friend: false },
    answers_history: []
  },
  {
    id: 'GUEST-15',
    name: 'Aditya Chauhan',
    access_code: 'KB-3F63-AY6F',
    group: 3,
    assigned_set: 15,
    status: 'WAITING_GROUP',
    score: 0,
    questions_completed: 0,
    lifelines_used: { fifty_fifty: false, phone_friend: false },
    answers_history: []
  },
  {
    id: 'GUEST-16',
    name: 'Ritu Bhattacharya',
    access_code: 'KB-VJF3-AK5W',
    group: 3,
    assigned_set: 16,
    status: 'WAITING_GROUP',
    score: 0,
    questions_completed: 0,
    lifelines_used: { fifty_fifty: false, phone_friend: false },
    answers_history: []
  },
  {
    id: 'GUEST-17',
    name: 'Gurpreet Singh',
    access_code: 'KBC-305',
    group: 3,
    assigned_set: 17,
    status: 'WAITING_GROUP',
    score: 0,
    questions_completed: 0,
    lifelines_used: { fifty_fifty: false, phone_friend: false },
    answers_history: []
  },
  {
    id: 'GUEST-18',
    name: 'Shreya Kulkarni',
    access_code: 'KBC-306',
    group: 3,
    assigned_set: 18,
    status: 'WAITING_GROUP',
    score: 0,
    questions_completed: 0,
    lifelines_used: { fifty_fifty: false, phone_friend: false },
    answers_history: []
  },

  // GROUP 4 (Guests 19 - 20)
  {
    id: 'GUEST-19',
    name: 'Devendra Rathore',
    access_code: 'KB-TBPN-RPQC',
    group: 4,
    assigned_set: 19,
    status: 'WAITING_GROUP',
    score: 0,
    questions_completed: 0,
    lifelines_used: { fifty_fifty: false, phone_friend: false },
    answers_history: []
  },
  {
    id: 'GUEST-20',
    name: 'Zoya Khan',
    access_code: 'KB-EMSM-7GMW',
    group: 4,
    assigned_set: 20,
    status: 'WAITING_GROUP',
    score: 0,
    questions_completed: 0,
    lifelines_used: { fifty_fifty: false, phone_friend: false },
    answers_history: []
  }
];

export const DEFAULT_PRIZE_LADDER = [
  { level: 1, amount: 1000, formatted: '₹1,000', is_safe_haven: false },
  { level: 2, amount: 2000, formatted: '₹2,000', is_safe_haven: false },
  { level: 3, amount: 5000, formatted: '₹5,000', is_safe_haven: true },   // Safe Haven 1
  { level: 4, amount: 10000, formatted: '₹10,000', is_safe_haven: false },
  { level: 5, amount: 20000, formatted: '₹20,000', is_safe_haven: true }, // Safe Haven 2
  { level: 6, amount: 50000, formatted: '₹50,000', is_safe_haven: false },
  { level: 7, amount: 100000, formatted: '₹1,00,000', is_safe_haven: false },
];
