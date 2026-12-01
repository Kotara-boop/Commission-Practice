# Commission Practice

Open `index.html` in a browser to practice calculating a 5% commission and the remaining 95% payout. Each random bet is between $5 and $15,000, in $5 increments. The payout is the bet minus the commission; the player also retains their original bet, less any bet chips borrowed to make change.

By default, bets range from $5 through $2,500, with each $5 increment equally likely. In the Up to $15,000 range, each bet has a 40% chance of being from $5 through $995, a 40% chance of being from $1,000 through $2,495, and a 20% chance of being from $2,500 through $15,000. Values within each range are equally likely.

- **Numbers:** Enter both amounts in dollars; answers are checked to the cent.
- **Poker chips:** Count the original bet chips on the left side of the green table. Their denominations sometimes vary, so the same amount may be shown with more chips rather than the fewest possible. Enter the commission in dollars, then tap a denomination in the chip row to add it to the chips given to the player on the right. Tap a chip in your guess to remove one, or edit the displayed count. White, red, green, black, purple, orange, and grey chips are worth $1, $5, $25, $100, $500, $1,000, and $5,000 respectively. Use 25-cent US quarters for fractional dollars.
- **Bet layout:** Grey, orange, black, and red chips are arranged in rows of five; purple and green chips are arranged in rows of four. Chips are the same size and overlap horizontally to fit the table.
- **Borrowing chips:** In poker-chip design, turn on **Check changes allowed** under **Change from player** to tap chips from the bet or the player's randomly generated, limited extra chips and move them to the borrowed area on the right. Tap a borrowed chip to return it to its original pool. The original bet consists of the remaining bet chips plus chips borrowed from the bet. The remaining bet plus chips given, minus extra player chips borrowed, must equal 195% of the original bet. Equivalently, chips given minus all borrowed chips must equal 95%. For a $100 bet, borrowing its $100 bet chip and giving $195 in chips leaves the player with $195; borrowing an extra $5 instead and giving $100 leaves the original bet plus a net $95. When the option is off (the default), chips given must equal 95% of the bet. Changing the toggle starts a new bet, and enabled and disabled modes keep separate statistics.
- **Mode rows:** Choose a *Design* (Numbers or Poker chips), a *Submission* (Commission and payout, or Payout only, which hides the commission entry), and a *Bet range* (Up to $15,000, $2,500 and under for $5–$2,500 bets, or Custom to pick your own minimum and maximum, rounded to $5 steps between $5 and $15,000). Each combination keeps its own statistics.

Changing modes starts a new bet. Each mode keeps separate commission and payout counts and accuracy percentages based on the first submission for each bet; payout-only mode tracks only payout. Blank or invalid answers on that submission count as incorrect, and retries do not change the recorded result. Statistics reset when the page is reloaded.

Each mode also shows the latest and average time for each answer. Timing starts when a new bet appears. You can press **Submit** beside the commission to record its time and lock it until you check the full answer. Otherwise, each time ends at that answer's last edit before the first check, so the two times can overlap. The initial bet and the first bet after changing modes are timed but excluded from the averages. Blank, untouched answers are excluded from the timing averages; retries and abandoned bets do not change the recorded times.

After checking, each answer's first-attempt time also appears beneath its feedback; a dash means no time was recorded for that answer.

To run the calculation tests with Node.js:

```sh
node --test game.test.js
```
