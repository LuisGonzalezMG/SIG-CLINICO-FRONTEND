import { Component, Input } from '@angular/core';
import { Sidebar } from '../sidebar/sidebar';
import { LayoutService } from '../../core/services/layout.service';

@Component({
  selector: 'app-shell',
  imports: [Sidebar],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.scss',
})
export class AppShell {
  @Input({ required: true }) title = '';

  constructor(readonly layout: LayoutService) {}
}
