const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.render('index', { 
    title: 'Technical Test - Integrated Application',
    description: 'Complete solution for technical test including Population Chart, Kafka Messaging, and Branching Strategy',
    features: [
      {
        name: 'Population Chart Indonesia 2024',
        description: 'Interactive visualization of Indonesian population data with multiple chart types',
        icon: '📊',
        link: '/population',
        color: 'primary'
      },
      {
        name: 'Kafka Producer & Consumer',
        description: 'Real-time message queue system with producer API and consumer dashboard',
        icon: '🔗',
        link: '/kafka',
        color: 'success'
      },
      {
        name: 'Branching Strategy Guide',
        description: 'Git workflow solution for handling production issues without conflicts',
        icon: '🌿',
        link: '/branching',
        color: 'info'
      }
    ]
  });
});

router.get('/branching', (req, res) => {
  const branchingStrategy = {
    problem: {
      title: "Problem Scenario",
      description: "Dalam 1 projek terdapat 3 branch pada repository:",
      branches: [
        { name: "Development", status: "Terdapat penambahan fitur A" },
        { name: "QA", status: "Sedang testing fitur B" },
        { name: "Production", status: "Ditemukan issue yang harus diperbaiki saat itu juga" }
      ]
    },
    solution: {
      title: "Recommended Solution",
      steps: [
        {
          step: 1,
          title: "Create Hotfix Branch",
          description: "Buat branch hotfix dari production branch",
          command: "git checkout -b hotfix/critical-issue production",
          explanation: "Isolasi perbaikan issue tanpa mengganggu development dan QA"
        },
        {
          step: 2,
          title: "Fix the Issue",
          description: "Perbaiki issue di branch hotfix",
          command: "# Lakukan perbaikan code\ngit add .\ngit commit -m 'fix: critical production issue'",
          explanation: "Fokus hanya pada perbaikan issue yang critical"
        },
        {
          step: 3,
          title: "Merge to Production",
          description: "Merge hotfix ke production dan deploy",
          command: "git checkout production\ngit merge hotfix/critical-issue\ngit push origin production",
          explanation: "Deploy perbaikan ke production secepat mungkin"
        },
        {
          step: 4,
          title: "Merge to Development",
          description: "Merge hotfix ke development branch",
          command: "git checkout development\ngit merge hotfix/critical-issue",
          explanation: "Pastikan development branch mendapatkan perbaikan"
        },
        {
          step: 5,
          title: "Merge to QA",
          description: "Merge hotfix ke QA branch",
          command: "git checkout qa\ngit merge hotfix/critical-issue",
          explanation: "Pastikan QA branch mendapatkan perbaikan untuk testing"
        },
        {
          step: 6,
          title: "Cleanup",
          description: "Hapus hotfix branch",
          command: "git branch -d hotfix/critical-issue",
          explanation: "Bersihkan branch yang sudah tidak digunakan"
        }
      ]
    },
    benefits: [
      "Issue production dapat diperbaiki dengan cepat",
      "Tidak mengganggu development fitur A",
      "Tidak mengganggu testing fitur B",
      "Semua branch tetap up-to-date dengan perbaikan",
      "Minimal conflict karena hotfix terisolasi"
    ]
  };

  res.render('branching-strategy', {
    title: 'Git Branching Strategy - Production Issue Solution',
    strategy: branchingStrategy
  });
});

module.exports = router;