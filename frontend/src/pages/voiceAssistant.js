import { renderPage, navigate, updateNavbar } from '../router.js';
import { apiFetch, formatINR } from '../auth.js';

// ─── Voice Assistant Page ────────────────────────────────────────────────────
export async function renderVoice(user) {
    updateNavbar(user);

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const supported = !!SpeechRecognition;

    renderPage(`
    <div class="page-wrapper narrow" style="max-width: 640px;">
      <div class="page-header">
        <button class="page-back-btn" id="back-btn">←</button>
        <div class="page-title-group">
          <div class="page-title">🎙️ AI Voice Assistant</div>
          <div class="page-desc">Bank with your voice — powered by Web Speech API</div>
        </div>
      </div>

      ${!supported ? `
        <div class="alert alert-warning">
          ⚠️ Your browser doesn't support the Web Speech API. Please use Chrome or Edge for the best experience.
        </div>
      ` : ''}

      <div class="card">
        <div class="voice-container">
          <!-- Orb -->
          <div class="voice-orb-container">
            <div class="voice-pulse-ring"></div>
            <div class="voice-pulse-ring"></div>
            <div class="voice-pulse-ring"></div>
            <button id="voice-btn" class="voice-orb" ${!supported ? 'disabled' : ''}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                <line x1="12" y1="19" x2="12" y2="23"/>
                <line x1="8"  y1="23" x2="16" y2="23"/>
              </svg>
            </button>
          </div>

          <div class="voice-status" id="voice-status">
            ${supported ? 'Press the microphone to start speaking' : 'Voice not supported in this browser'}
          </div>

          <!-- Transcript -->
          <div class="voice-transcript">
            <div class="transcript-label">🎤 You said</div>
            <div class="transcript-text" id="voice-transcript">—</div>
          </div>

          <!-- Response -->
          <div class="voice-response" id="voice-response-box">
            <div class="transcript-label">🤖 KodBank AI</div>
            <div class="transcript-text" id="voice-response">Awaiting your command...</div>
          </div>

          <!-- Command hints -->
          <div class="voice-commands-hint">
            <div class="transcript-label">💡 Try saying</div>
            <div class="commands-grid">
              <div class="command-chip" data-command="check my balance">"Check my balance"</div>
              <div class="command-chip" data-command="show my transactions">"Show my transactions"</div>
              <div class="command-chip" data-command="send 500 rupees to rahul">"Send 500 rupees to Rahul"</div>
              <div class="command-chip" data-command="go to transfer">"Go to transfer"</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `);

    document.getElementById('back-btn').addEventListener('click', () => navigate('/dashboard'));

    // Click on command chips to simulate voice input
    document.querySelectorAll('.command-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            const cmd = chip.dataset.command;
            processCommand(cmd, user);
        });
    });

    if (!supported) return;

    // ─── Speech Recognition Setup ───────────────────────────────────────────────
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = true;

    let isListening = false;
    const voiceBtn = document.getElementById('voice-btn');
    const statusEl = document.getElementById('voice-status');
    const transcriptEl = document.getElementById('voice-transcript');

    voiceBtn.addEventListener('click', () => {
        if (isListening) {
            recognition.stop();
            return;
        }
        recognition.start();
    });

    recognition.onstart = () => {
        isListening = true;
        voiceBtn.classList.add('listening');
        statusEl.textContent = '🔴 Listening... Speak now';
        transcriptEl.textContent = '...';
    };

    recognition.onresult = (event) => {
        let transcript = '';
        for (const result of event.results) {
            transcript += result[0].transcript;
        }
        transcriptEl.textContent = transcript;
    };

    recognition.onend = async () => {
        isListening = false;
        voiceBtn.classList.remove('listening');
        statusEl.textContent = 'Processing command...';

        const command = transcriptEl.textContent.trim().toLowerCase();
        if (command && command !== '...' && command !== '—') {
            await processCommand(command, user);
        } else {
            statusEl.textContent = 'Press the microphone to start speaking';
        }
    };

    recognition.onerror = (e) => {
        isListening = false;
        voiceBtn.classList.remove('listening');
        statusEl.textContent = `Error: ${e.error}. Press mic to retry.`;
    };
}

// ─── Command Parser & Executor ────────────────────────────────────────────────
async function processCommand(text, user) {
    const responseEl = document.getElementById('voice-response');
    const statusEl = document.getElementById('voice-status');
    const transcriptEl = document.getElementById('voice-transcript');

    if (transcriptEl && !transcriptEl.textContent.includes(text)) {
        transcriptEl.textContent = text;
    }

    responseEl.textContent = '⏳ Processing...';

    const cmd = text.toLowerCase();

    // ── Check Balance ──
    if (cmd.includes('balance') || cmd.includes('money') || cmd.includes('how much')) {
        const { ok, data } = await apiFetch('/balance');
        if (ok) {
            const msg = `Your current balance is ${formatINR(data.balance)}`;
            responseEl.textContent = `💰 ${msg}`;
            speak(msg);
        } else {
            responseEl.textContent = `❌ ${data.message}`;
        }
        statusEl && (statusEl.textContent = 'Command processed. Press mic for another.');
        return;
    }

    // ── Show Transactions ──
    if (cmd.includes('transaction') || cmd.includes('history') || cmd.includes('statement')) {
        responseEl.textContent = '📊 Taking you to transaction history...';
        speak('Showing your transaction history');
        setTimeout(() => navigate('/transactions'), 1200);
        return;
    }

    // ── Send Money: "send X rupees to NAME" ──
    const sendMatch = cmd.match(/send\s+(\d+)\s+(?:rupees?|rs|inr)?\s+to\s+(\w+)/i);
    if (sendMatch) {
        const amount = parseInt(sendMatch[1], 10);
        const toUser = sendMatch[2];
        responseEl.textContent = `💸 Sending ₹${amount} to ${toUser}...`;
        speak(`Transferring ${amount} rupees to ${toUser}`);

        const { ok, data } = await apiFetch('/transfer', {
            method: 'POST',
            body: { toUsername: toUser, amount },
        });

        if (ok) {
            responseEl.textContent = `✅ ${data.message}`;
            speak(`Transfer successful. ${data.message}`);
            if (data.fraudWarning) {
                responseEl.textContent += `\n⚠️ Fraud alert: ${data.fraudReasons.join(', ')}`;
            }
        } else {
            responseEl.textContent = `❌ ${data.message}`;
            speak(`Transfer failed. ${data.message}`);
        }
        statusEl && (statusEl.textContent = 'Command processed. Press mic for another.');
        return;
    }

    // ── Navigation ──
    if (cmd.includes('transfer') || cmd.includes('send money')) {
        speak('Opening transfer page');
        responseEl.textContent = '💸 Opening Transfer page...';
        setTimeout(() => navigate('/transfer'), 800);
        return;
    }

    if (cmd.includes('qr') || cmd.includes('scan')) {
        speak('Opening QR payment');
        responseEl.textContent = '📱 Opening QR Payment...';
        setTimeout(() => navigate('/qr'), 800);
        return;
    }

    if (cmd.includes('dashboard') || cmd.includes('home')) {
        speak('Going to dashboard');
        responseEl.textContent = '🏠 Going to Dashboard...';
        setTimeout(() => navigate('/dashboard'), 800);
        return;
    }

    if (cmd.includes('logout') || cmd.includes('sign out')) {
        speak('Logging you out, goodbye!');
        responseEl.textContent = '👋 Logging out...';
        setTimeout(async () => {
            await apiFetch('/logout', { method: 'POST' });
            navigate('/login');
        }, 1000);
        return;
    }

    // ── Greeting ──
    if (cmd.includes('hello') || cmd.includes('hi') || cmd.includes('hey')) {
        const msg = `Hello ${user.username}! How can I help you with your banking today?`;
        responseEl.textContent = `👋 ${msg}`;
        speak(msg);
        statusEl && (statusEl.textContent = 'Press mic for another command.');
        return;
    }

    // ── Unknown ──
    responseEl.textContent = `🤔 I didn't understand "${text}". Try: "check my balance", "send 500 rupees to Rahul", or "show transactions".`;
    speak('Sorry, I did not understand that command.');
    statusEl && (statusEl.textContent = 'Press mic to try again.');
}

// ─── Text-to-Speech ───────────────────────────────────────────────────────────
function speak(text) {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-IN';
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
    }
}
