(function () {
  var step = MA.step, aside = MA.aside, code = MA.code, c = MA.c;
  MA.lesson("what-a-branch-is", {
    intro:
      '<p class="lead">A branch is a movable name for one of your commits.</p>' +
      '<p>Suppose you want to try a risky change to a project and keep the working version safe. A branch lets you do that: a separate line of commits that starts where you are now. The word sounds like a copy of all your files, but a branch is much smaller than that. It is only a label that points to one commit.</p>' +
      '<p>Git also keeps a label called <code>HEAD</code> that says which branch you are on. When you make a commit, the branch you are on moves forward to it. Every other branch stays where it was.</p>' +
      '<p>The first branch of a repository is called <code>main</code> in this course, because of the <code>-b main</code> in <code>git init -b main</code>. A plain <code>git init</code> uses whatever name your Git settings give it, often <code>master</code>. In this lesson you create branches, move between them, and see how their commits and files are kept apart.</p>',
    kps: [
      {
        title: "A branch is a label",
        lead: "Creating a branch copies nothing. It adds a name.",
        key: ["staging-area"],
        work:
          '<p class="problem">Ana\'s repository has two commits on <code>main</code>. She wants to start a line of work called <code>ideas</code>. What does <code>git branch ideas</code> do, and how does she see the result?</p>' +
          step(1, "List the branches",
            '<p><code>git branch</code> with nothing after it lists the branches. The star marks the one you are on.</p>' +
            code('$ git branch\n* main')) +
          step(2, "Create the new branch",
            '<p><code>git branch ideas</code> creates a branch called <code>ideas</code> at the commit she is on.</p>' +
            code('$ git branch ideas\n$ git branch\n  ideas\n* main') +
            '<p>The list is in alphabetical order. The star is still on <code>main</code>: creating a branch does not move her.</p>') +
          step(3, "See where the labels point",
            code('$ git log --oneline\n5d320d0 (HEAD -> main, ideas) Add Call Sam\n6a644e2 Add todo list\n\n$ git status\nOn branch main\nnothing to commit, working tree clean') +
            '<p>In the log, <code>HEAD -> main</code> says she is on <code>main</code>. The name <code>ideas</code> sits on the same commit. Two labels point to one commit, and no file was copied.</p>') +
          '<p class="answer">Answer: <mark>git branch ideas adds a label at the current commit; she stays on main</mark></p>' +
          aside("Watch out", 'Creating a branch does not switch to it. Until you move to it, new commits still go on the branch you were on.'),
        questions: [
          {
            stem: '<p>Leo\'s repository has 40 files and 10 commits. He runs <code>git branch trial</code>.</p><p class="ask">What has Git copied?</p>',
            opts: [
              'All 40 files, into a new folder called <code>trial</code>.',
              'All 10 commits, into a second history.',
              'Only the files changed in the latest commit.',
              'Nothing: it adds a new name that points to the commit he is on.',
              'Only the message of the latest commit.'
            ],
            ans: 3,
            sol: [
              'A branch is a label that points to one commit.',
              '<code>git branch trial</code> adds the label <code>trial</code> at the commit Leo is on.',
              'No file and no commit is copied.'
            ],
            end: 'Nothing is copied: Git adds a new name that points to the commit he is on.',
            trap: 'Options A and B suppose that a branch copies the project or its history. Options C and E suppose that it copies part of the latest commit. It copies nothing.'
          },
          {
            stem: '<p>Zed ran <code>git branch</code> and got:</p>' +
              code('  docs\n* main\n  trial') +
              '<p class="ask">Which branch is Zed on?</p>',
            opts: [
              c('main'),
              c('docs') + ', the first name in the list',
              c('trial') + ', the last name in the list',
              'All three at once',
              'Git does not say'
            ],
            ans: 0,
            sol: [
              'The star marks the branch you are on.',
              'It stands before <code>main</code>.',
              'The list is in alphabetical order, so the position says nothing about where he is.'
            ],
            end: 'Zed is on main.',
            trap: 'Options B and C guess from the position in the list, which is only alphabetical. Option D forgets that you are on one branch at a time. Option E ignores the star.'
          },
          {
            stem: '<p>Lena\'s garden repository gives:</p>' +
              code('$ git log --oneline\n2fd5f2f (HEAD -> main) Add herbs\na25cfa8 (old) Fix typo\na2e36b5 Add watering plan\n9cb1156 Plant tomatoes') +
              '<p class="ask">Which commit does the branch <code>old</code> point to?</p>',
            opts: [
              'Add herbs',
              'Add watering plan',
              'Plant tomatoes',
              'None: <code>old</code> is only a note',
              'Fix typo'
            ],
            ans: 4,
            sol: [
              'A name in parentheses sits on the commit it points to.',
              '<code>(old)</code> is on the line <i>Fix typo</i>.',
              '<code>(HEAD -> main)</code> is on <i>Add herbs</i>, so she is on <code>main</code>, one commit ahead.'
            ],
            end: 'The branch old points to Fix typo.',
            trap: 'Option A is the commit that <code>main</code> points to. Options B and C pick another line instead of the one where the name stands. Option D takes the label for a comment.'
          },
          {
            stem: '<p>Ana is on <code>main</code>. She runs <code>git branch ideas</code>, then edits a file, stages it and makes a commit.</p><p class="ask">What does the history look like afterwards?</p>',
            opts: [
              'Both <code>main</code> and <code>ideas</code> have moved to the new commit.',
              '<code>main</code> has moved to the new commit, and <code>ideas</code> is still on the older one.',
              '<code>ideas</code> has moved to the new commit, and <code>main</code> is still on the older one.',
              'Neither has moved, because a commit needs a switch first.',
              'Git has made a third branch for the new commit.'
            ],
            ans: 1,
            sol: [
              '<code>git branch ideas</code> creates the branch but does not move her to it.',
              'She is still on <code>main</code>, so the commit goes on <code>main</code>.',
              '<code>ideas</code> stays on the commit it was created at.'
            ],
            end: 'main has moved to the new commit, and ideas is still on the older one.',
            trap: 'Option C assumes that the new branch is the one she is on. Option A supposes the two labels travel together. Option D invents a rule, and option E invents a branch.'
          },
          {
            stem: '<p>Vik is on <code>main</code> and wants a new branch called <code>fix</code> at his current commit. He wants to stay where he is.</p><p class="ask">Which command does that?</p>',
            opts: [
              c('git branch'),
              c('git commit fix'),
              c('git branch fix'),
              c('git add fix'),
              c('git log fix')
            ],
            ans: 2,
            sol: [
              '<code>git branch fix</code> creates the branch at the current commit and leaves him on <code>main</code>.',
              '<code>git branch</code> alone only lists the branches.',
              '<code>git commit</code> and <code>git add</code> work on files, and <code>git log fix</code> reads a branch that does not exist yet.'
            ],
            end: 'The command is git branch fix.',
            trap: 'Option A lists the branches and creates none. Options B and D treat <code>fix</code> as a file name. Option E tries to read a branch that has not been created.'
          }
        ]
      },
      {
        title: "Switching and committing",
        lead: "A commit moves the branch you are on, and only that one.",
        key: ["staging-area"],
        work:
          '<p class="problem">Ana\'s <code>main</code> and <code>ideas</code> point to the same commit. She wants to commit a new line, <i>Plan trip</i>, on <code>ideas</code> and leave <code>main</code> alone. How does she do it?</p>' +
          step(1, "Move to the branch",
            '<p><code>git switch</code> followed by a branch name moves her to that branch. Older guides use <code>git checkout</code> for this; this course uses <code>git switch</code>.</p>' +
            code('$ git switch ideas\nSwitched to branch \'ideas\'\n\n$ git log --oneline\n5d320d0 (HEAD -> ideas, main) Add Call Sam\n6a644e2 Add todo list') +
            '<p><code>HEAD</code> now points to <code>ideas</code>. To create a branch and move to it in one step, add <code>-c</code>:</p>' +
            code('$ git switch -c errands\nSwitched to a new branch \'errands\'')) +
          step(2, "Commit on it",
            '<p>She adds the line, stages the file and commits.</p>' +
            code('$ git commit -m "Add Plan trip"\n[ideas b3f5fb5] Add Plan trip\n 1 file changed, 1 insertion(+)\n\n$ git log --oneline\nb3f5fb5 (HEAD -> ideas) Add Plan trip\n5d320d0 (main) Add Call Sam\n6a644e2 Add todo list') +
            '<p>Only <code>ideas</code> moved forward. <code>main</code> still points to <i>Add Call Sam</i>.</p>') +
          step(3, "Go back and forth",
            '<p>Switching also changes the files in the folder to match the branch.</p>' +
            code('$ git switch main\nSwitched to branch \'main\'\n$ cat todo.txt\nPay rent\nCall Sam\n\n$ git switch ideas\nSwitched to branch \'ideas\'\n$ cat todo.txt\nPay rent\nCall Sam\nPlan trip') +
            '<p>On <code>main</code> the file has two lines. On <code>ideas</code> it has three. Each branch keeps its own version.</p>') +
          '<p class="answer">Answer: <mark>git switch ideas, then add and commit; only ideas moves, and main stays at Add Call Sam</mark></p>' +
          aside("Watch out", 'If you have edits that are not committed and the other branch has a different version of the same file, Git refuses to switch. It prints an error and leaves everything as it was. Commit the edits first.'),
        questions: [
          {
            stem: '<p>Ola ran this command and then made a commit.</p>' +
              code('$ git switch docs\nSwitched to branch \'docs\'') +
              '<p class="ask">Which branch moved to the new commit?</p>',
            opts: [
              c('main'),
              c('docs'),
              'Both <code>main</code> and <code>docs</code>',
              'Neither, until he switches back',
              'A new branch called <code>HEAD</code>'
            ],
            ans: 1,
            sol: [
              'The commit moves the branch you are on.',
              'After <code>git switch docs</code> he is on <code>docs</code>.',
              'Every other branch stays where it was.'
            ],
            end: 'The branch docs moved to the new commit.',
            trap: 'Option A forgets the switch. Option C supposes that all branches move together. Option D invents a delay. Option E takes <code>HEAD</code> for a branch; it is the label that says which branch you are on.'
          },
          {
            stem: '<p>Lena switched to a new branch called <code>fix</code> and made one commit. Then she ran:</p>' +
              code('$ git log --oneline\nbec77d1 (HEAD -> fix) Water twice a day\n7eae5f3 (main) Add watering plan\n49d57dc Plant tomatoes') +
              '<p class="ask">Which statement is true?</p>',
            opts: [
              c('main') + ' now points to <i>Water twice a day</i>.',
              'The commit <i>Water twice a day</i> is on both branches.',
              'Git has deleted the branch <code>main</code>.',
              'Git has moved <i>Add watering plan</i> onto <code>fix</code>.',
              c('main') + ' still points to <i>Add watering plan</i>, and the new commit is only on <code>fix</code>.'
            ],
            ans: 4,
            sol: [
              '<code>(HEAD -> fix)</code> sits on the newest commit, so <code>fix</code> moved there.',
              '<code>(main)</code> sits on <i>Add watering plan</i>, so <code>main</code> did not move.',
              'The new commit belongs to <code>fix</code> only.'
            ],
            end: 'main still points to Add watering plan, and the new commit is only on fix.',
            trap: 'Options A and B suppose that <code>main</code> moved with her. Option C reads the shorter log as a deletion. Option D has the wrong idea of what a commit move does to older commits.'
          },
          {
            stem: '<p>Ben\'s <code>main</code> branch has two files, <code>a.txt</code> and <code>b.txt</code>. His branch <code>trial</code> has those two and a third file, <code>c.txt</code>, which was added in a commit on <code>trial</code>. He is on <code>trial</code> and runs <code>git switch main</code>, then <code>ls</code>.</p><p class="ask">What does <code>ls</code> list?</p>',
            opts: [
              c('a.txt') + ', ' + c('b.txt') + ' and ' + c('c.txt'),
              c('c.txt') + ' only',
              c('a.txt') + ' and ' + c('b.txt'),
              'No files, until he commits',
              c('a.txt') + ', ' + c('b.txt') + ' and an empty ' + c('c.txt')
            ],
            ans: 2,
            sol: [
              '<code>git switch</code> changes the files in the folder to match the branch.',
              '<code>main</code> has no <code>c.txt</code>, so the file leaves the folder.',
              'The commit on <code>trial</code> still holds it, and it comes back when he switches to <code>trial</code>.'
            ],
            end: 'The folder lists a.txt and b.txt.',
            trap: 'Option A forgets that the folder follows the branch. Option B reverses it. Option D supposes the switch empties the folder. Option E supposes the file stays as an empty shell.'
          },
          {
            stem: '<p>Nora wants to create a branch called <code>notes</code> and move to it in a single command.</p><p class="ask">Which command does that?</p>',
            opts: [
              c('git branch notes'),
              c('git switch notes'),
              c('git commit -c notes'),
              c('git switch -c notes'),
              c('git add notes')
            ],
            ans: 3,
            sol: [
              '<code>git switch -c notes</code> creates the branch and moves to it.',
              '<code>git branch notes</code> creates it but does not move.',
              '<code>git switch notes</code> alone fails, because no branch called <code>notes</code> exists yet.'
            ],
            end: 'The command is git switch -c notes.',
            trap: 'Option A creates the branch and leaves her where she was. Option B tries to move to a branch that does not exist, so Git prints <code>fatal: invalid reference: notes</code>. Options C and E mix up other commands.'
          },
          {
            stem: '<p>Ina edited <code>todo.txt</code> and has not committed. She ran <code>git switch ideas</code>, and Git printed:</p>' +
              code('error: Your local changes to the following files would be overwritten by checkout:\n\ttodo.txt\nPlease commit your changes or stash them before you switch branches.\nAborting') +
              '<p class="ask">She wants to keep her edit. What should she do?</p>',
            opts: [
              'Commit the edit on the branch she is on, then run <code>git switch ideas</code> again.',
              'Run <code>git branch ideas</code> to make Git accept the switch.',
              'Delete the branch <code>ideas</code>.',
              'Edit <code>todo.txt</code> a second time, so that the files differ.',
              'Run <code>git restore todo.txt</code>, then switch.'
            ],
            ans: 0,
            sol: [
              'Git refuses because the switch would overwrite the edit in <code>todo.txt</code>, and nothing has saved it.',
              'Committing saves the edit, so nothing is lost.',
              'After that the switch works.'
            ],
            end: 'She commits the edit on the branch she is on, then runs git switch ideas again.',
            trap: 'Option B does not help, because the branch already exists. Option C removes the target. Option D makes no difference. Option E makes the switch work, but it throws the edit away, and she wants to keep it.'
          }
        ]
      },
      {
        title: "Branches that go different ways",
        lead: "Each branch keeps its own commits, so the history can split.",
        key: ["what-a-commit-is"],
        work:
          '<p class="problem">Ana made a commit on <code>trip</code>, went back to <code>main</code> and made a different commit there. What does the history look like, and which commits does each branch hold?</p>' +
          step(1, "Commit on each branch",
            '<p>Both branches started at <i>Add todo list</i>. On <code>trip</code> she added a file; on <code>main</code> she added a line to <code>todo.txt</code>.</p>' +
            code('$ git commit -m "Add trip plan"\n[trip f9f1741] Add trip plan\n 1 file changed, 1 insertion(+)\n create mode 100644 trip.txt\n\n$ git switch main\nSwitched to branch \'main\'\n$ git commit -m "Add Call Sam"\n[main 0dde0c6] Add Call Sam\n 1 file changed, 1 insertion(+)')) +
          step(2, "Read the graph",
            '<p><code>git log --oneline</code> shows only the commits that lead back from the branch you are on. To see every branch, add <code>--all</code>. Adding <code>--graph</code> draws the lines.</p>' +
            code('$ git log --oneline --graph --all\n* 0dde0c6 (HEAD -> main) Add Call Sam\n| * f9f1741 (trip) Add trip plan\n|/  \n* 6a644e2 Add todo list') +
            '<p>The line splits below <i>Add Call Sam</i> and <i>Add trip plan</i>. <i>Add todo list</i> is the last commit the two branches share. Each branch has one commit that the other lacks.</p>') +
          step(3, "See the files of each branch",
            code('$ git switch trip\nSwitched to branch \'trip\'\n$ cat todo.txt\nPay rent\n$ ls\ntodo.txt\ntrip.txt\n\n$ git switch main\nSwitched to branch \'main\'\n$ cat todo.txt\nPay rent\nCall Sam\n$ ls\ntodo.txt') +
            '<p>On <code>trip</code> the folder has the trip file, and <code>todo.txt</code> has one line. On <code>main</code> there is no trip file, and <code>todo.txt</code> has two lines. Neither branch knows about the other\'s change yet.</p>') +
          '<p class="answer">Answer: <mark>the history splits after Add todo list; main holds Add Call Sam, trip holds Add trip plan, and each has its own files</mark></p>' +
          aside("Watch out", 'A plain <code>git log --oneline</code> on <code>main</code> would not list <i>Add trip plan</i>. The commit exists, but it is not on the path that leads back from <code>main</code>.'),
        questions: [
          {
            stem: '<p>Kai\'s story repository gives:</p>' +
              code('$ git log --oneline --graph --all\n* 6a1bbe2 (HEAD -> main) Add cover\n| * a76073c (chapters) Write chapter two\n| * f564c57 Write chapter one\n|/  \n* 4a8854f Start story') +
              '<p class="ask">Which is the last commit that <code>main</code> and <code>chapters</code> have in common?</p>',
            opts: [
              'Add cover',
              'Write chapter two',
              'Start story',
              'Write chapter one',
              'They have no commit in common.'
            ],
            ans: 2,
            sol: [
              'The two lines of work split at the point where the graph forks.',
              'The fork is below <i>Add cover</i> and <i>Write chapter one</i>.',
              'The commit under the fork is <i>Start story</i>: both branches lead back to it.'
            ],
            end: 'The last commit they have in common is Start story.',
            trap: 'Options A and B are tips of the branches, each on only one of them. Option D is on <code>chapters</code> only. Option E forgets that both branches began at the same commit.'
          },
          {
            stem: '<p>Raj made a commit on the branch <code>docs</code>, then ran <code>git switch main</code> and <code>git log --oneline</code>. His new commit is not in the list.</p><p class="ask">Where is the commit?</p>',
            opts: [
              'Lost, because he switched away without saving it.',
              'Deleted by <code>git switch</code>.',
              'In the staging area, waiting for the next commit.',
              'Still on <code>docs</code>. The log lists only the commits that lead back from the branch he is on.',
              'In the folder only, as a modified file.'
            ],
            ans: 3,
            sol: [
              'A commit belongs to the branch it was made on and stays there.',
              '<code>git log</code> lists the commits that lead back from the branch you are on, and the commit is not among them.',
              '<code>git switch docs</code> or <code>git log --oneline --all</code> would show it again.'
            ],
            end: 'The commit is still on docs; the log lists only commits that lead back from the branch he is on.',
            trap: 'Options A and B suppose that leaving a branch loses its commits. Option C confuses a commit with a staged change. Option E confuses a commit with an edit in the folder.'
          },
          {
            stem: '<p>Taz is on <code>main</code> and wants to see the commits of every branch in one list, not only the commits that lead back from <code>main</code>.</p><p class="ask">Which command does that?</p>',
            opts: [
              c('git log --oneline --all'),
              c('git log --oneline'),
              c('git branch'),
              c('git status'),
              c('git log --oneline main')
            ],
            ans: 0,
            sol: [
              '<code>--all</code> makes <code>git log</code> start from every branch.',
              '<code>git log --oneline</code> and <code>git log --oneline main</code> start from the branch he is on, which is <code>main</code>.',
              '<code>git branch</code> and <code>git status</code> list no commits.'
            ],
            end: 'The command is git log --oneline --all.',
            trap: 'Options B and E start only from <code>main</code>. Option C lists branch names, and option D shows the state of the files.'
          },
          {
            stem: '<p>Kay\'s repository has one commit, <i>Start</i>. She creates a branch <code>ideas</code>, commits <i>Add A</i> on it, switches to <code>main</code> and commits <i>Add B</i> there. Then she runs <code>git log --oneline</code> on <code>main</code>.</p><p class="ask">Which commits does it list, newest first?</p>',
            opts: [
              'Add A, Add B, Start',
              'Add A, Start',
              'Add B, Add A, Start',
              'Add B',
              'Add B, Start'
            ],
            ans: 4,
            sol: [
              'On <code>main</code>, the log lists the commits that lead back from <code>main</code>.',
              '<i>Add B</i> is the newest, and its parent is <i>Start</i>.',
              '<i>Add A</i> is on <code>ideas</code> only, so it is not listed.'
            ],
            end: 'It lists Add B, Start, newest first.',
            trap: 'Options A and C include <i>Add A</i>, which is on the other branch. Option B lists the line that leads back from <code>ideas</code>, not from <code>main</code>. Option D leaves out the commit that came before.'
          },
          {
            stem: '<p>Uma wanted to try an idea on a branch called <code>experiment</code>. She forgot to switch to it, stayed on <code>main</code> and made a commit.</p><p class="ask">Where is that commit?</p>',
            opts: [
              'On <code>experiment</code>, because that is the branch she meant.',
              'On <code>main</code>, and <code>experiment</code> is still on the older commit.',
              'On both branches.',
              'Nowhere, because a commit needs a switch first.',
              'In the staging area.'
            ],
            ans: 1,
            sol: [
              'A commit goes on the branch that <code>HEAD</code> points to, whatever she meant.',
              'She was on <code>main</code>, so <code>main</code> moved.',
              '<code>experiment</code> did not move.'
            ],
            end: 'The commit is on main, and experiment is still on the older commit.',
            trap: 'Option A goes by her intention, but Git goes by the branch she is on. Option C supposes that the branches move together. Option D invents a rule, and option E mixes a commit up with a staged change.'
          }
        ]
      }
    ]
  });
})();
