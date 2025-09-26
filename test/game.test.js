// ゲーム全体の統合テスト

describe('目押しゲーム統合テスト', () => {
    let game;

    beforeEach(() => {
        // 各テストの前にゲームを初期化
        game = new MeoshiGame();
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.clearAllTimers();
        jest.useRealTimers();
    });

    describe('ゲームフロー', () => {
        test('参加者登録から結果表示までの一連の流れ', () => {
            // 状態確認用のコールバック
            const stateCallback = jest.fn();
            game.onStateChange(stateCallback);

            // 初期状態
            expect(game.getState()).toBe('registration');

            // 参加者登録
            game.addParticipant('太郎');
            game.addParticipant('花子');
            expect(game.getParticipants().length).toBe(2);

            // ゲーム開始
            game.startGame();
            expect(game.getState()).toBe('playing');
            expect(game.getCurrentPlayer().name).toBe('太郎');
            expect(game.getCurrentPlayer().targetTime).toBeDefined();

            // 太郎のプレイ
            game.startTimer();
            jest.advanceTimersByTime(12300); // 12.3秒
            game.stopTimer();
            expect(game.getState()).toBe('result');

            // 次のプレイヤーへ
            game.nextPlayer();
            expect(game.getState()).toBe('playing');
            expect(game.getCurrentPlayer().name).toBe('花子');

            // 花子のプレイ
            game.startTimer();
            jest.advanceTimersByTime(10800); // 10.8秒
            game.stopTimer();
            expect(game.getState()).toBe('result');

            // ゲーム終了
            game.nextPlayer();
            expect(game.getState()).toBe('ranking');
            expect(stateCallback).toHaveBeenLastCalledWith('ranking');
        });

        test('一人でもプレイ可能', () => {
            game.addParticipant('太郎');
            game.startGame();
            
            game.startTimer();
            jest.advanceTimersByTime(11000);
            game.stopTimer();
            
            game.nextPlayer();
            expect(game.getState()).toBe('ranking');
        });
    });

    describe('ゲーム状態管理', () => {
        test('不正な状態遷移を防ぐ', () => {
            // 参加者なしでゲーム開始はできない
            expect(() => game.startGame()).toThrow('参加者が登録されていません');

            game.addParticipant('太郎');
            game.startGame();

            // プレイ中に参加者追加はできない
            expect(() => game.addParticipant('花子')).toThrow('ゲーム中は参加者を追加できません');

            // タイマー開始前に停止はできない
            expect(() => game.stopTimer()).toThrow('タイマーが開始されていません');
        });

        test('ゲームリセット機能', () => {
            game.addParticipant('太郎');
            game.addParticipant('花子');
            game.startGame();
            game.startTimer();
            jest.advanceTimersByTime(5000);
            game.stopTimer();

            game.reset();

            expect(game.getState()).toBe('registration');
            expect(game.getParticipants().length).toBe(0);
            expect(game.getCurrentPlayer()).toBeUndefined();
        });
    });

    describe('プレイヤー管理', () => {
        test('現在のプレイヤー情報を取得できる', () => {
            game.addParticipant('太郎');
            game.addParticipant('花子');
            game.startGame();

            const currentPlayer = game.getCurrentPlayer();
            expect(currentPlayer.name).toBe('太郎');
            expect(currentPlayer.targetTime).toBeGreaterThanOrEqual(10);
            expect(currentPlayer.targetTime).toBeLessThanOrEqual(15);
        });

        test('プレイ順序は登録順', () => {
            const names = ['太郎', '花子', '次郎', '四郎'];
            names.forEach(name => game.addParticipant(name));
            game.startGame();

            const playOrder = [];
            for (let i = 0; i < names.length; i++) {
                playOrder.push(game.getCurrentPlayer().name);
                game.startTimer();
                jest.advanceTimersByTime(10000);
                game.stopTimer();
                if (i < names.length - 1) {
                    game.nextPlayer();
                }
            }

            expect(playOrder).toEqual(names);
        });
    });

    describe('結果表示', () => {
        test('各プレイヤーの結果を取得できる', () => {
            game.addParticipant('太郎');
            game.startGame();

            const targetTime = game.getCurrentPlayer().targetTime;
            game.startTimer();
            jest.advanceTimersByTime(targetTime * 1000 + 300); // 目標+0.3秒
            game.stopTimer();

            const result = game.getCurrentResult();
            expect(result.playerName).toBe('太郎');
            expect(result.targetTime).toBe(targetTime);
            expect(result.actualTime).toBeCloseTo(targetTime + 0.3, 1);
            expect(result.difference).toBeCloseTo(0.3, 1);
        });

        test('結果メッセージが適切', () => {
            game.addParticipant('太郎');
            game.startGame();

            const targetTime = game.getCurrentPlayer().targetTime;
            
            // ぴったりの場合
            game.startTimer();
            jest.advanceTimersByTime(targetTime * 1000);
            game.stopTimer();
            expect(game.getResultMessage()).toContain('完璧');

            // リセットして近い場合をテスト
            game.reset();
            game.addParticipant('太郎');
            game.startGame();
            const targetTime2 = game.getCurrentPlayer().targetTime;
            game.startTimer();
            jest.advanceTimersByTime(targetTime2 * 1000 + 200); // 0.2秒差
            game.stopTimer();
            expect(game.getResultMessage()).toContain('惜しい');

            // リセットして離れている場合をテスト
            game.reset();
            game.addParticipant('太郎');
            game.startGame();
            const targetTime3 = game.getCurrentPlayer().targetTime;
            game.startTimer();
            jest.advanceTimersByTime(targetTime3 * 1000 + 2000); // 2秒差
            game.stopTimer();
            expect(game.getResultMessage()).toContain('もう少し');
        });
    });

    describe('ランキング表示', () => {
        test('最終ランキングを取得できる', () => {
            const players = [
                { name: '太郎', targetDiff: 0.5 },
                { name: '花子', targetDiff: 0.2 },
                { name: '次郎', targetDiff: 1.0 }
            ];

            players.forEach(player => game.addParticipant(player.name));
            game.startGame();

            players.forEach((player, index) => {
                const targetTime = game.getCurrentPlayer().targetTime;
                game.startTimer();
                jest.advanceTimersByTime((targetTime + player.targetDiff) * 1000);
                game.stopTimer();
                
                if (index < players.length - 1) {
                    game.nextPlayer();
                } else {
                    game.nextPlayer(); // 最後のnextでランキング画面へ
                }
            });

            const ranking = game.getRanking();
            expect(ranking[0].name).toBe('花子');
            expect(ranking[0].rank).toBe(1);
            expect(ranking[1].name).toBe('太郎');
            expect(ranking[1].rank).toBe(2);
            expect(ranking[2].name).toBe('次郎');
            expect(ranking[2].rank).toBe(3);
        });
    });

    describe('UI更新通知', () => {
        test('状態変更時にコールバックが呼ばれる', () => {
            const callback = jest.fn();
            game.onStateChange(callback);

            game.addParticipant('太郎');
            game.startGame();
            expect(callback).toHaveBeenCalledWith('playing');

            game.startTimer();
            jest.advanceTimersByTime(10000);
            game.stopTimer();
            expect(callback).toHaveBeenCalledWith('result');

            game.nextPlayer();
            expect(callback).toHaveBeenCalledWith('ranking');
        });

        test('タイマー更新時にコールバックが呼ばれる', () => {
            const callback = jest.fn();
            game.onTimeUpdate(callback);

            game.addParticipant('太郎');
            game.startGame();
            game.startTimer();

            jest.advanceTimersByTime(300);
            expect(callback).toHaveBeenCalledTimes(3);
            expect(callback).toHaveBeenLastCalledWith(0.3, true); // 3秒以下なので表示
            
            jest.advanceTimersByTime(3000);
            expect(callback).toHaveBeenLastCalledWith(3.3, false); // 3秒超なので非表示
        });
    });
});