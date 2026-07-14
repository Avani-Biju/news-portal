import { Component } from '@angular/core';

@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header {

  currentDate = '';
  currentTime = '';

  ngOnInit() {

    this.updateDateTime();

    setInterval(() => {
      this.updateDateTime();
    }, 1000);

  }

  updateDateTime() {

    const now = new Date();

    this.currentDate = now.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    this.currentTime = now.toLocaleTimeString();

  }

}