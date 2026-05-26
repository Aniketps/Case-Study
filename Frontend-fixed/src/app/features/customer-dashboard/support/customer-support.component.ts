import { Component } from '@angular/core';

@Component({
  selector: 'app-customer-support',
  template: `
    <div class="support-wrap">
      <div class="support-card">
        <h3>Support & Help</h3>
        <div class="faq">
          <div class="faq-item" *ngFor="let q of faqs" (click)="q.open = !q.open">
            <div class="faq-q">{{ q.question }}<span>{{ q.open ? '▲' : '▼' }}</span></div>
            <div class="faq-a" *ngIf="q.open">{{ q.answer }}</div>
          </div>
        </div>
      </div>
      <div class="contact-card">
        <h3>📞 Contact Us</h3>
        <div class="contact-item">support&#64;ticketqueue.com</div>
        <div class="contact-item">1800-123-4567 (Toll Free)</div>
        <div class="contact-item">Mon–Sat, 9AM–6PM</div>
      </div>
    </div>
  `,
  styles: [`
    .support-wrap { display: grid; grid-template-columns: 1fr 320px; gap: 20px; }
    .support-card, .contact-card { background: #fff; border-radius: 12px; padding: 28px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
    h3 { margin: 0 0 20px; font-size: 18px; font-weight: 700; color: #1a1f2e; }
    .faq { display: flex; flex-direction: column; gap: 10px; }
    .faq-item { border: 1px solid #f0f0f0; border-radius: 8px; overflow: hidden; cursor: pointer; }
    .faq-q { padding: 14px 16px; font-size: 14px; font-weight: 600; color: #1a1f2e;
      display: flex; justify-content: space-between; align-items: center; background: #fafafa; }
    .faq-a { padding: 12px 16px; font-size: 13px; color: #666; line-height: 1.6; background: #fff; }
    .contact-item { padding: 10px 0; font-size: 14px; color: #555; border-bottom: 1px solid #f5f5f5; }
  `]
})
export class CustomerSupportComponent {
  faqs = [
    { question: 'How do I book a ticket?', answer: 'Go to Movies section, choose your movie and click "Book Now". Your request will be placed IN QUEUE and allocated by the theater.', open: false },
    { question: 'How do I cancel a ticket?', answer: 'Go to "Ticket in Process", find your allocated ticket and click "Cancel". The cancellation will be processed by the theater admin.', open: false },
    { question: 'How long does it take to get a seat allocated?', answer: 'Seat allocation depends on the theater. Typically it is processed within a few hours of your request.', open: false },
    { question: 'What if my request is rejected?', answer: 'If rejected, you can submit a new request for a different show or contact support for assistance.', open: false },
  ];
}
