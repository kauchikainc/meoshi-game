// タイマー機能のテスト

describe('タイマー機能', () => {
    let timer;

    beforeEach(() => {
        // 各テストの前にタイマーを初期化
        timer = new GameTimer();
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.clearAllTimers();
        jest.useRealTimers();
    });

    describe('タイマーの開始と停止', () => {
        test('タイマーを開始できる', () => {
            timer.start();
            
            expect(timer.isRunning()).toBe(true);
            expect(timer.getElapsedTime()).toBe(0);
        });

        test('タイマーを停止できる', () => {
            timer.start();
            jest.advanceTimersByTime(5000); // 5秒経過
            const elapsed = timer.stop();
            
            expect(timer.isRunning()).toBe(false);
            expect(elapsed).toBeCloseTo(5.0, 1);
        });

        test('停止後の経過時間は変化しない', () => {
            timer.start();
            jest.advanceTimersByTime(3000);
            const stoppedTime = timer.stop();
            
            jest.advanceTimersByTime(2000); // さらに2秒経過
            expect(timer.getElapsedTime()).toBe(stoppedTime);
        });
    });

    describe('経過時間の取得', () => {
        test('100ミリ秒ごとに更新される', () => {
            timer.start();
            
            expect(timer.getElapsedTime()).toBe(0);
            
            jest.advanceTimersByTime(100);
            expect(timer.getElapsedTime()).toBeCloseTo(0.1, 1);
            
            jest.advanceTimersByTime(100);
            expect(timer.getElapsedTime()).toBeCloseTo(0.2, 1);
            
            jest.advanceTimersByTime(300);
            expect(timer.getElapsedTime()).toBeCloseTo(0.5, 1);
        });

        test('小数点以下1桁で表示される', () => {
            timer.start();
            jest.advanceTimersByTime(1234);
            
            const elapsed = timer.getElapsedTime();
            expect(elapsed).toBeCloseTo(1.2, 1);
            expect(elapsed.toString()).toMatch(/^\d+\.\d$/);
        });
    });

    describe('表示制御', () => {
        test('3秒までは表示フラグがtrue', () => {
            timer.start();
            
            expect(timer.shouldShowTime()).toBe(true);
            
            jest.advanceTimersByTime(1000);
            expect(timer.shouldShowTime()).toBe(true);
            
            jest.advanceTimersByTime(1000);
            expect(timer.shouldShowTime()).toBe(true);
            
            jest.advanceTimersByTime(900);
            expect(timer.shouldShowTime()).toBe(true);
        });

        test('3秒を超えたら表示フラグがfalse', () => {
            timer.start();
            
            jest.advanceTimersByTime(3100);
            expect(timer.shouldShowTime()).toBe(false);
            
            jest.advanceTimersByTime(2000);
            expect(timer.shouldShowTime()).toBe(false);
        });

        test('停止後は常に表示フラグがtrue', () => {
            timer.start();
            jest.advanceTimersByTime(5000); // 5秒経過
            timer.stop();
            
            expect(timer.shouldShowTime()).toBe(true);
        });
    });

    describe('コールバック機能', () => {
        test('時間更新時にコールバックが呼ばれる', () => {
            const callback = jest.fn();
            timer.onTimeUpdate(callback);
            
            timer.start();
            jest.advanceTimersByTime(300); // 300ミリ秒経過
            
            expect(callback).toHaveBeenCalledTimes(3); // 100ms, 200ms, 300ms
        });

        test('コールバックに現在の経過時間が渡される', () => {
            const callback = jest.fn();
            timer.onTimeUpdate(callback);
            
            timer.start();
            jest.advanceTimersByTime(100);
            
            expect(callback).toHaveBeenLastCalledWith(0.1);
        });

        test('停止後はコールバックが呼ばれない', () => {
            const callback = jest.fn();
            timer.onTimeUpdate(callback);
            
            timer.start();
            jest.advanceTimersByTime(200);
            const callCount = callback.mock.calls.length;
            
            timer.stop();
            jest.advanceTimersByTime(200);
            
            expect(callback).toHaveBeenCalledTimes(callCount);
        });
    });

    describe('リセット機能', () => {
        test('タイマーをリセットできる', () => {
            timer.start();
            jest.advanceTimersByTime(5000);
            timer.stop();
            
            timer.reset();
            
            expect(timer.isRunning()).toBe(false);
            expect(timer.getElapsedTime()).toBe(0);
            expect(timer.shouldShowTime()).toBe(true);
        });

        test('リセット後に再開できる', () => {
            timer.start();
            jest.advanceTimersByTime(3000);
            timer.stop();
            timer.reset();
            
            timer.start();
            jest.advanceTimersByTime(1000);
            
            expect(timer.getElapsedTime()).toBeCloseTo(1.0, 1);
        });
    });

    describe('エラーハンドリング', () => {
        test('既に開始しているタイマーを再度開始しようとしてもエラーにならない', () => {
            timer.start();
            expect(() => timer.start()).not.toThrow();
            expect(timer.isRunning()).toBe(true);
        });

        test('開始していないタイマーを停止してもエラーにならない', () => {
            expect(() => timer.stop()).not.toThrow();
            expect(timer.getElapsedTime()).toBe(0);
        });
    });
});