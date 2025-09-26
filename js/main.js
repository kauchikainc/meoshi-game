// メインのアプリケーションロジック
document.addEventListener('DOMContentLoaded', () => {
    // ゲームインスタンスを作成
    const game = new MeoshiGame();
    
    // DOM要素の取得
    const screens = {
        registration: document.getElementById('registration-screen'),
        game: document.getElementById('game-screen'),
        result: document.getElementById('result-screen'),
        ranking: document.getElementById('ranking-screen')
    };
    
    // 参加者登録関連
    const participantNameInput = document.getElementById('participant-name');
    const addParticipantBtn = document.getElementById('add-participant-btn');
    const participantsList = document.getElementById('participants');
    const startGameBtn = document.getElementById('start-game-btn');
    
    // ゲーム画面関連
    const currentPlayerName = document.getElementById('current-player-name');
    const targetTimeDisplay = document.getElementById('target-time');
    const currentTimeDisplay = document.getElementById('current-time');
    const startTimerBtn = document.getElementById('start-timer-btn');
    const stopTimerBtn = document.getElementById('stop-timer-btn');
    
    // 結果画面関連
    const resultPlayerName = document.getElementById('result-player-name');
    const nextPlayerBtn = document.getElementById('next-player-btn');
    
    // ランキング画面関連
    const rankingTbody = document.getElementById('ranking-tbody');
    const restartBtn = document.getElementById('restart-btn');
    
    // 画面切り替え関数
    function showScreen(screenName) {
        Object.keys(screens).forEach(key => {
            screens[key].classList.toggle('active', key === screenName);
        });
    }
    
    // 参加者リストの更新
    function updateParticipantsList() {
        const participants = game.getParticipants();
        participantsList.innerHTML = '';
        
        participants.forEach(p => {
            const li = document.createElement('li');
            li.textContent = p.name;
            participantsList.appendChild(li);
        });
        
        // ゲーム開始ボタンの有効/無効
        startGameBtn.disabled = participants.length === 0;
    }
    
    // 参加者追加
    addParticipantBtn.addEventListener('click', () => {
        const name = participantNameInput.value.trim();
        if (name) {
            game.addParticipant(name);
            participantNameInput.value = '';
            updateParticipantsList();
            participantNameInput.focus();
        }
    });
    
    // エンターキーで参加者追加
    participantNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addParticipantBtn.click();
        }
    });
    
    // ゲーム開始
    startGameBtn.addEventListener('click', () => {
        game.startGame();
    });
    
    // タイマー開始
    startTimerBtn.addEventListener('click', () => {
        game.startTimer();
        startTimerBtn.style.display = 'none';
        stopTimerBtn.style.display = 'block';
    });
    
    // タイマー停止
    stopTimerBtn.addEventListener('click', () => {
        game.stopTimer();
    });
    
    // 次のプレイヤー
    nextPlayerBtn.addEventListener('click', () => {
        game.nextPlayer();
    });
    
    // 新しいゲームを開始
    restartBtn.addEventListener('click', () => {
        game.reset();
        updateParticipantsList();
    });
    
    // ゲーム画面の更新
    function updateGameScreen() {
        const player = game.getCurrentPlayer();
        if (!player) return;
        
        currentPlayerName.textContent = `${player.name}さんの番`;
        targetTimeDisplay.textContent = `${player.targetTime}.0秒`;
        currentTimeDisplay.textContent = '0.0秒';
        startTimerBtn.style.display = 'block';
        stopTimerBtn.style.display = 'none';
    }
    
    // 結果画面の更新
    function updateResultScreen() {
        const result = game.getCurrentResult();
        if (!result) return;
        
        resultPlayerName.textContent = result.playerName;
        // 詳細な結果は表示しない
        
        // 最後の参加者の場合はボタンテキストを変更
        if (game.isLastPlayer()) {
            nextPlayerBtn.textContent = '結果を表示';
        } else {
            nextPlayerBtn.textContent = '次のプレイヤー';
        }
    }
    
    // ランキング画面の更新
    function updateRankingScreen() {
        const ranking = game.getRanking();
        rankingTbody.innerHTML = '';
        
        ranking.forEach(entry => {
            const tr = document.createElement('tr');
            if (entry.rank === 1) {
                tr.classList.add('rank-1');
            }
            
            tr.innerHTML = `
                <td>${entry.rank}位</td>
                <td>${entry.name}</td>
                <td>${entry.targetTime}.0秒</td>
                <td>${entry.actualTime.toFixed(1)}秒</td>
                <td>${entry.difference.toFixed(1)}秒</td>
            `;
            
            rankingTbody.appendChild(tr);
        });
    }
    
    // 状態変更時の処理
    game.onStateChange((state) => {
        switch (state) {
            case 'registration':
                showScreen('registration');
                break;
            case 'playing':
                showScreen('game');
                updateGameScreen();
                break;
            case 'result':
                showScreen('result');
                updateResultScreen();
                break;
            case 'ranking':
                showScreen('ranking');
                updateRankingScreen();
                break;
        }
    });
    
    // タイマー更新時の処理
    game.onTimeUpdate((time, shouldShow) => {
        currentTimeDisplay.textContent = `${time.toFixed(1)}秒`;
        currentTimeDisplay.classList.toggle('hidden', !shouldShow);
    });
    
    // 初期表示
    showScreen('registration');
    participantNameInput.focus();
});