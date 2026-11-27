import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Button } from 'primeng/button';

@Component({
  selector: 'lib-homepage',
  imports: [RouterModule, DatePipe, Button],
  templateUrl: './homepage.html',
  styleUrl: './homepage.scss',
})
export class Homepage {}
