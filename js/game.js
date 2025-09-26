// ゲーム全体を管理するクラス
class MeoshiGame {
    constructor() {
        this.participants = new ParticipantManager();
        this.timer = new GameTimer();
        this.state = 'registration'; // registration, playing, result, ranking
        this.currentPlayerIndex = -1;
        this.stateChangeCallbacks = [];
        this.timeUpdateCallbacks = [];
        
        // タイマーコールバックを設定
        this.setupTimerCallback();
    }

    // タイマーコールバックを設定
    setupTimerCallback() {
        this.timer.onTimeUpdate((time) => {
            const shouldShow = this.timer.shouldShowTime();
            this.timeUpdateCallbacks.forEach(callback => {
                callback(time, shouldShow);
            });
        });
    }

    // 状態を取得
    getState() {
        return this.state;
    }

    // 状態を変更
    setState(newState) {
        this.state = newState;
        this.stateChangeCallbacks.forEach(callback => {
            callback(newState);
        });
    }

    // 参加者を追加
    addParticipant(name) {
        if (this.state !== 'registration') {
            throw new Error('ゲーム中は参加者を追加できません');
        }
        return this.participants.add(name);
    }

    // 参加者リストを取得
    getParticipants() {
        return this.participants.getAll();
    }

    // ゲーム開始
    startGame() {
        if (this.participants.getAll().length === 0) {
            throw new Error('参加者が登録されていません');
        }
        
        this.currentPlayerIndex = 0;
        const currentPlayer = this.getCurrentPlayer();
        this.participants.assignTargetTime(currentPlayer.id);
        this.setState('playing');
    }

    // 現在のプレイヤーを取得
    getCurrentPlayer() {
        const players = this.participants.getAll();
        if (this.currentPlayerIndex >= 0 && this.currentPlayerIndex < players.length) {
            return players[this.currentPlayerIndex];
        }
        return undefined;
    }

    // タイマー開始
    startTimer() {
        if (this.state !== 'playing') {
            throw new Error('ゲーム中ではありません');
        }
        this.timer.start();
    }

    // タイマー停止
    stopTimer() {
        if (!this.timer.isRunning()) {
            throw new Error('タイマーが開始されていません');
        }
        
        const actualTime = this.timer.stop();
        const currentPlayer = this.getCurrentPlayer();
        this.participants.recordResult(currentPlayer.id, actualTime);
        this.setState('result');
    }

    // 現在の結果を取得
    getCurrentResult() {
        const player = this.getCurrentPlayer();
        if (!player || !player.result) return null;
        
        return {
            playerName: player.name,
            targetTime: player.targetTime,
            actualTime: player.result.actualTime,
            difference: player.result.difference
        };
    }

    // 結果メッセージを取得
    getResultMessage() {
        const result = this.getCurrentResult();
        if (!result) return '';
        
        const diff = result.difference;
        
        if (diff === 0) {
            return '完璧！ピッタリです！';
        } else if (diff <= 0.3) {
            return '惜しい！とても近いです！';
        } else if (diff <= 1.0) {
            return 'なかなか良い結果です！';
        } else {
            return 'もう少し頑張りましょう！';
        }
    }

    // 次のプレイヤーへ
    nextPlayer() {
        this.timer.reset();
        this.setupTimerCallback(); // タイマーリセット後にコールバックを再設定
        this.currentPlayerIndex++;
        
        if (this.currentPlayerIndex >= this.participants.getAll().length) {
            // 全員終了
            this.setState('ranking');
        } else {
            // 次のプレイヤー
            const currentPlayer = this.getCurrentPlayer();
            this.participants.assignTargetTime(currentPlayer.id);
            this.setState('playing');
        }
    }

    // 最後のプレイヤーかチェック
    isLastPlayer() {
        return this.currentPlayerIndex === this.participants.getAll().length - 1;
    }

    // ランキングを取得
    getRanking() {
        return this.participants.getRanking();
    }

    // ゲームをリセット
    reset() {
        this.participants.reset();
        this.timer.reset();
        this.currentPlayerIndex = -1;
        this.setState('registration');
    }

    // 状態変更時のコールバックを登録
    onStateChange(callback) {
        this.stateChangeCallbacks.push(callback);
    }

    // 時間更新時のコールバックを登録
    onTimeUpdate(callback) {
        this.timeUpdateCallbacks.push(callback);
    }
}