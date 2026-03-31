import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../../core/services/data.service';

@Component({
  selector: 'app-ai-assistant',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Floating Chat Button -->
    <button (click)="toggleChat()" class="chat-fab" [class.open]="isOpen()">
      @if (isOpen()) { ✕ } @else { 💬 }
    </button>

    <!-- Chat Window -->
    <div *ngIf="isOpen()" class="chat-window">
      <div class="chat-header">
        <h3>✨ Service Assistant</h3>
        <p>Ask me about bookings or services</p>
      </div>

      <!-- Messages Area -->
      <div class="chat-body" #scrollMe [scrollTop]="scrollMe.scrollHeight">
        @for (msg of messages(); track $index) {
          <div class="message" [class.user]="msg.role === 'user'">
            <div class="bubble">
              {{ msg.text }}
            </div>
          </div>
        }
        @if (isLoading()) {
          <div class="message assistant">
            <div class="bubble typing">...</div>
          </div>
        }
      </div>

      <!-- Input Bar -->
      <div class="chat-footer">
        <input 
          [(ngModel)]="userInput" 
          (keyup.enter)="sendMessage()" 
          placeholder="e.g. Find me a plumber..." 
          [disabled]="isLoading()"
        />
        <button (click)="sendMessage()" [disabled]="isLoading() || !userInput()">🚀</button>
      </div>
    </div>
  `,
  styles: [`
    .chat-fab {
      position: fixed; bottom: 20px; right: 20px;
      width: 60px; height: 60px; border-radius: 50%;
      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
      color: white; border: none; font-size: 24px; cursor: pointer;
      box-shadow: 0 4px 15px rgba(99, 102, 241, 0.4); z-index: 1001;
      transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }
    .chat-fab.open { transform: rotate(90deg); background: #ef4444; }

    .chat-window {
      position: fixed; bottom: 90px; right: 20px;
      width: 350px; height: 500px; border-radius: 16px;
      background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(10px);
      box-shadow: 0 10px 40px rgba(0,0,0,0.15); z-index: 1000;
      display: flex; flex-direction: column; overflow: hidden;
      border: 1px solid rgba(255,255,255,0.3);
    }

    .chat-header {
      padding: 20px; background: #6366f1; color: white;
    }
    .chat-header h3 { margin: 0; font-size: 1.1rem; }
    .chat-header p { margin: 4px 0 0; font-size: 0.8rem; opacity: 0.8; }

    .chat-body {
      flex: 1; padding: 15px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px;
      background: #f8fafc;
    }

    .message { display: flex; flex-direction: column; }
    .message.user { align-items: flex-end; }
    .message .bubble {
      max-width: 80%; padding: 10px 14px; border-radius: 12px;
      font-size: 0.9rem; line-height: 1.4;
    }
    .user .bubble { background: #6366f1; color: white; border-bottom-right-radius: 2px; }
    .message:not(.user) .bubble { background: white; color: #1e293b; border-bottom-left-radius: 2px; box-shadow: 0 2px 5px rgba(0,0,0,0.05); }

    .chat-footer {
      padding: 15px; background: white; border-top: 1px solid #e2e8f0; display: flex; gap: 10px;
    }
    .chat-footer input {
      flex: 1; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 12px; outline: none;
    }
    .chat-footer button {
      background: #6366f1; border: none; border-radius: 8px; color: white; padding: 8px 15px; cursor: pointer;
    }

    .typing { animation: pulse 1s infinite alternate; font-weight: bold; color: #6366f1; }
    @keyframes pulse { from { opacity: 0.5; } to { opacity: 1; } }
  `]
})
export class AiAssistantComponent {
  private dataService = inject(DataService);

  isOpen = signal(false);
  isLoading = signal(false);
  userInput = signal('');
  messages = signal<{role: 'user' | 'ai', text: string}[]>([
    { role: 'ai', text: 'Hello! I am your AI Assistant. How can I help you today?' }
  ]);

  toggleChat() {
    this.isOpen.set(!this.isOpen());
  }

  sendMessage() {
    const text = this.userInput().trim();
    if (!text || this.isLoading()) return;

    // Add user message to state
    this.messages.update(prev => [...prev, { role: 'user', text }]);
    this.userInput.set('');
    this.isLoading.set(true);

    this.dataService.askAI(text).subscribe({
      next: (res) => {
        this.messages.update(prev => [...prev, { role: 'ai', text: res.data.answer }]);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.messages.update(prev => [...prev, { role: 'ai', text: "Sorry, I'm experiencing some network issues. Please check your Gemini API key." }]);
        this.isLoading.set(false);
      }
    });
  }
}
