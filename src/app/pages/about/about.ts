import { Component } from '@angular/core';

@Component({
  selector: 'app-about',
  imports: [],
  templateUrl: './about.html',
  styleUrl: './about.css'
})
export class About {
  readonly principles = [
    'Independent reporting grounded in verified information and public-interest journalism.',
    'Clear, readable coverage across world affairs, technology, sport, finance, and culture.',
    'A digital reading experience inspired by leading newspaper front pages rather than social feeds.'
  ];

  readonly coverageAreas = [
    { title: 'World Desk', description: 'Diplomacy, policy, climate, and cross-border developments.' },
    { title: 'Technology Desk', description: 'AI, software, product strategy, cybersecurity, and chip innovation.' },
    { title: 'Business Desk', description: 'Markets, macroeconomics, industry trends, and personal finance angles.' }
  ];
}
