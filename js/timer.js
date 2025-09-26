// タイマー管理クラス
class GameTimer {
    constructor() {
        this.startTime = null;
        this.elapsedTime = 0;
        this.isRunningFlag = false;
        this.intervalId = null;
        this.callbacks = [];
    }

    // タイマー開始
    start() {
        if (this.isRunningFlag) return;
        
        this.startTime = Date.now();
        this.isRunningFlag = true;
        
        // 100ミリ秒ごとに更新
        this.intervalId = setInterval(() => {
            this.updateTime();
        }, 100);
    }

    // タイマー停止
    stop() {
        if (!this.isRunningFlag) return this.elapsedTime;
        
        this.isRunningFlag = false;
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        
        this.updateTime();
        return this.elapsedTime;
    }

    // 経過時間を更新
    updateTime() {
        if (this.startTime) {
            const now = Date.now();
            const elapsed = (now - this.startTime) / 1000;
            this.elapsedTime = Math.round(elapsed * 10) / 10; // 小数点以下1桁
            
            // コールバックを実行
            this.callbacks.forEach(callback => {
                callback(this.elapsedTime);
            });
        }
    }

    // 経過時間を取得
    getElapsedTime() {
        return this.elapsedTime;
    }

    // タイマーが動作中かチェック
    isRunning() {
        return this.isRunningFlag;
    }

    // 時間を表示すべきかチェック（3秒まではtrue）
    shouldShowTime() {
        // 停止後は常に表示
        if (!this.isRunningFlag && this.startTime !== null) {
            return true;
        }
        // 3秒以下なら表示
        return this.elapsedTime <= 3.0;
    }

    // 時間更新時のコールバックを登録
    onTimeUpdate(callback) {
        this.callbacks.push(callback);
    }

    // リセット
    reset() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }
        this.startTime = null;
        this.elapsedTime = 0;
        this.isRunningFlag = false;
        this.intervalId = null;
        this.callbacks = [];
    }
}