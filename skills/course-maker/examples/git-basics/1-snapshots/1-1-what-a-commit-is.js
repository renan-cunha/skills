(function () {
  var step = MA.step, aside = MA.aside, tip = MA.tip, code = MA.code, c = MA.c;
  // two or more commands, written one after the other in a sentence
  function seq() { return [].slice.call(arguments).map(c).join(", then "); }
  MA.lesson("what-a-commit-is", {
    intro:
      '<p class="lead">A commit is a saved snapshot of your project, kept with a short message that says what changed.</p>' +
      '<p>Many games let you save before a hard level. If the level goes badly, you load the save and try again. A commit is a save point for your files: Git stores how every file looked at that moment, and you can come back to it later.</p>' +
      '<p>In this lesson you make your first commits, read the list of commits that Git keeps, and see that a commit does not change once it is made.</p>',
    kps: [
      {
        title: "Making your first commit",
        lead: "A commit takes two commands: one to choose what is saved and one to save it.",
        key: [],
        work:
          '<p class="problem">Ana keeps a shopping list in a file called <code>shopping.txt</code>, in a folder that Git has never seen. How does she save the list as her first commit?</p>' +
          step(1, "Turn the folder into a repository",
            '<p>Git keeps its records in a hidden folder called <code>.git</code> inside your project folder. A folder that has one is a repository. The command <code>git init</code> creates it. The part <code>-b main</code> names the first line of work <code>main</code>; you will see what that means in the second unit.</p>' +
            code('$ git init -b main\nInitialized empty Git repository in /home/ana/shopping/.git/') +
            '<p>Nothing is saved yet. The folder is ready to keep a history.</p>') +
          step(2, "Choose what goes into the commit",
            '<p>Git does not save every file by itself. You name the files for the next commit with <code>git add</code>. It prints nothing when it works.</p>' +
            code('$ git add shopping.txt') +
            '<p>The next lesson explains what <code>git add</code> does inside. For now, remember that a file must be added before a commit can include it.</p>') +
          step(3, "Save it with a message",
            '<p>The command <code>git commit</code> makes the commit. The option <code>-m</code> gives the message, in quotation marks.</p>' +
            code('$ git commit -m "Add shopping list"\n[main (root-commit) 9207e1d] Add shopping list\n 1 file changed, 1 insertion(+)\n create mode 100644 shopping.txt') +
            '<p>The first line says that the commit is on <code>main</code>, that it is the <code>root-commit</code> (the first one, with nothing before it), and that its short ID is <code>9207e1d</code>. The second line says that one file went in, with one line of text added.</p>') +
          '<p class="answer">Answer: <mark>git init -b main, then git add shopping.txt, then git commit -m "Add shopping list"</mark></p>' +
          tip("Once per computer", 'Each commit records who made it, so Git needs your name and email. Set them once with ' + c('git config --global user.name "Ana"') + ' and ' + c('git config --global user.email "ana@example.com"') + '. Some computers guess these from your username and others refuse to commit until they are set.'),
        questions: [
          {
            stem: '<p>Leo has a folder with two files, <code>notes.txt</code> and <code>todo.txt</code>. He opens a terminal in it and runs <code>git init -b main</code>.</p><p class="ask">Which statement is true right after that command?</p>',
            opts: [
              'Both files are saved in a first commit.',
              'The folder is a repository, and it holds no commits yet.',
              'Git has made a backup copy of the folder somewhere else.',
              'Git has saved the names of the two files but not what is in them.',
              'Git waits until he edits a file and then makes the first commit.'
            ],
            ans: 1,
            sol: [
              '<code>git init</code> creates the hidden <code>.git</code> folder, where Git will keep the history.',
              'A commit is made only by <code>git commit</code>, so no commit exists yet.',
              'Running <code>git log</code> now would print: <code>fatal: your current branch \'main\' does not have any commits yet</code>.'
            ],
            end: 'The folder is a repository, and it holds no commits yet.',
            trap: 'Option A treats <code>git init</code> as a save, and option D as a partial save; it only prepares the folder. Option E imagines Git committing by itself, but Git commits only when asked.'
          },
          {
            stem: '<p>Mia\'s folder holds <code>pasta.txt</code> and is not yet a repository.</p><p class="ask">Which sequence of commands makes her first commit?</p>',
            opts: [
              seq('git add pasta.txt', 'git commit -m "Add pasta recipe"', 'git init -b main'),
              seq('git init -b main', 'git commit -m "Add pasta recipe"', 'git add pasta.txt'),
              seq('git init -b main', 'git add pasta.txt', 'git log'),
              seq('git init -b main', 'git add pasta.txt', 'git commit -m "Add pasta recipe"'),
              seq('git add pasta.txt', 'git init -b main', 'git commit -m "Add pasta recipe"')
            ],
            ans: 3,
            sol: [
              'The folder must become a repository first: <code>git init -b main</code>.',
              'Then the file is chosen with <code>git add pasta.txt</code>.',
              'Last, <code>git commit -m "Add pasta recipe"</code> saves what was chosen.'
            ],
            end: 'Initialize the repository, add the file, then commit.',
            trap: 'Options A and E run <code>git add</code> before the repository exists, so it fails. Option B commits before anything is added, so Git reports that there is nothing to commit. Option C never commits.'
          },
          {
            stem: '<p>Mia ran the right commands in a new repository. Her last command printed:</p>' +
              code('[main (root-commit) cc80772] Add recipes\n 2 files changed, 4 insertions(+)\n create mode 100644 bread.txt\n create mode 100644 pasta.txt') +
              '<p class="ask">Which statement is true of this commit?</p>',
            opts: [
              'It is the first commit in the repository and holds two files.',
              'It is the first commit in the repository and holds four files.',
              'It is the second commit in the repository and holds two files.',
              'It is the first commit in the repository and holds one file with four lines.',
              'It is on a branch called <code>root-commit</code> and holds two files.'
            ],
            ans: 0,
            sol: [
              '<code>(root-commit)</code> marks a commit with nothing before it, so it is the first.',
              '<code>2 files changed</code> and the two <code>create mode</code> lines show that two files went in.',
              '<code>4 insertions(+)</code> counts lines of text added, not files.'
            ],
            end: 'It is the first commit in the repository and holds two files.',
            trap: 'Option B reads the four lines as four files, and option D reads the two files as one. Option C counts it as a later commit, although <code>root-commit</code> marks the first. Option E takes it for a name of a line of work, but the name is <code>main</code>.'
          },
          {
            stem: '<p>Sam has added <code>plan.txt</code> and runs <code>git commit</code> with no <code>-m</code>. A text editor opens.</p><p class="ask">What should he do to finish the commit?</p>',
            opts: [
              'Close the editor at once, because the commit is already made.',
              'Type <code>git add plan.txt</code> in the editor and save.',
              'Type the names of the files to include and save.',
              'Close the terminal and run <code>git commit</code> again.',
              'Type a message on the first line, then save and close the editor.'
            ],
            ans: 4,
            sol: [
              'Without <code>-m</code>, Git asks for the message in a text editor.',
              'The commit is made when the editor is saved and closed with a message in it.',
              'Closing it with no message makes Git print <code>Aborting commit due to empty commit message.</code> and nothing is saved.'
            ],
            end: 'He types a message on the first line, then saves and closes the editor.',
            trap: 'Option A believes the commit is made before the message exists; an empty message aborts it. Options B and C mix up the editor with the earlier steps: files are chosen with <code>git add</code> in the terminal, before the commit. Option D starts over without ever writing a message.'
          },
          {
            stem: '<p>Priya created <code>budget.txt</code> in her repository and ran <code>git commit -m "Add budget"</code>. Git printed:</p>' +
              code('On branch main\nUntracked files:\n  (use "git add <file>..." to include in what will be committed)\n\tbudget.txt\n\nnothing added to commit but untracked files present (use "git add" to track)') +
              '<p class="ask">What should Priya do?</p>',
            opts: [
              'Run <code>git commit -m "Add budget"</code> again.',
              'Run <code>git init -b main</code> again.',
              'Run <code>git add budget.txt</code>, then <code>git commit -m "Add budget"</code>.',
              'Delete <code>budget.txt</code> and create it again.',
              'Run <code>git log</code> to find the commit that holds it.'
            ],
            ans: 2,
            sol: [
              'The file is listed as untracked: Git sees it but nothing has chosen it for a commit.',
              '<code>git add budget.txt</code> chooses it.',
              'Then the same <code>git commit</code> command saves it.'
            ],
            end: 'She runs git add budget.txt, then git commit -m "Add budget".',
            trap: 'Option A repeats the command that just failed: nothing changed, so the result is the same. Option B is not needed, because the repository already exists. Option D does nothing about the missing <code>git add</code>.'
          }
        ]
      },
      {
        title: "Reading the history",
        lead: "Git keeps a list of every commit. Learn to read it.",
        key: [],
        work:
          '<p class="problem">Ana has made three commits in her shopping repository. How does she list them, and how does she read the list?</p>' +
          step(1, "Run git log",
            '<p><code>git log</code> prints every commit, newest first.</p>' +
            code('$ git log\ncommit 8993187be024b863f14a671df35cebcd7ab7186e (HEAD -> main)\nAuthor: Ana <ana@example.com>\nDate:   Wed Nov 15 01:13:20 2023 +0000\n\n    Add bread\n\ncommit 55f0f29e12f4a3c66e0b68263621d01800f0cba4\nAuthor: Ana <ana@example.com>\nDate:   Wed Nov 15 00:13:20 2023 +0000\n\n    Add eggs\n\ncommit 9207e1d750c3ddb426452fe6726c354d63f2f184\nAuthor: Ana <ana@example.com>\nDate:   Tue Nov 14 23:13:20 2023 +0000\n\n    Add shopping list') +
            '<p>Each entry is one commit. The long string after <code>commit</code> is its ID: 40 characters that no other commit has. Then come the author, the date and the message. <code>(HEAD -> main)</code> marks the commit the folder is at now. For now, read it as "you are here".</p>') +
          step(2, "Ask for the short form",
            '<p>Forty characters are too many to read. <code>git log --oneline</code> prints one line per commit: the first seven characters of the ID, then the message.</p>' +
            code('$ git log --oneline\n8993187 (HEAD -> main) Add bread\n55f0f29 Add eggs\n9207e1d Add shopping list') +
            '<p>Seven characters are enough to tell commits apart in a small repository.</p>') +
          step(3, "Follow the chain",
            '<p>Every commit remembers the commit that came just before it, called its parent. <i>Add bread</i> has <i>Add eggs</i> as its parent, and <i>Add eggs</i> has <i>Add shopping list</i>. The first commit has no parent. The log starts at the newest commit and walks back along this chain.</p>') +
          '<p class="answer">Answer: <mark>git log shows every commit, newest first; git log --oneline shows the same list with one short line each</mark></p>' +
          aside("Watch out", 'The log is newest first, so the first commit Ana made is the last line, not the first.'),
        questions: [
          {
            stem: '<p>Dev ran a command in his garden repository and got:</p>' +
              code('$ git log --oneline\n899432f (HEAD -> main) Add herbs\n9784a31 Fix typo\ncfd2680 Add watering plan\n35065b7 Plant tomatoes') +
              '<p class="ask">What was the message of the first commit he made?</p>',
            opts: [
              'Add herbs',
              'Fix typo',
              'Plant tomatoes',
              'Add watering plan',
              'HEAD -> main'
            ],
            ans: 2,
            sol: [
              'The log lists commits newest first.',
              'So the oldest commit is the last line.',
              'The last line is <code>35065b7 Plant tomatoes</code>.'
            ],
            end: 'The first commit he made was Plant tomatoes.',
            trap: 'Option A is the first line, which is the newest commit. Option E reads the marker as a message.'
          },
          {
            stem: '<p>Nia wants a short list of her commits, with one line for each.</p><p class="ask">Which command prints it?</p>',
            opts: [
              c('git log --oneline'),
              c('git log'),
              c('git status'),
              c('git history'),
              c('git list')
            ],
            ans: 0,
            sol: [
              '<code>git log</code> alone prints several lines for each commit.',
              'Adding <code>--oneline</code> prints one line each.',
              '<code>git status</code> does not list commits, and <code>git history</code> and <code>git list</code> are not Git commands.'
            ],
            end: 'The command is git log --oneline.',
            trap: 'Option B is the long form with the author and date. Option C shows the state of your files, not the commits.'
          },
          {
            stem: '<p>One entry of <code>git log</code> starts with this line:</p>' +
              code('commit 8993187be024b863f14a671df35cebcd7ab7186e (HEAD -> main)') +
              '<p class="ask">What ID would <code>git log --oneline</code> show for this commit?</p>',
            opts: [
              c('main'),
              c('HEAD'),
              c('ab7186e'),
              c('8993187be024b863f14a671df35cebcd7ab7186e'),
              c('8993187')
            ],
            ans: 4,
            sol: [
              'The ID of the commit is the long string after the word <code>commit</code>.',
              'The short form is its first seven characters: <code>8993187</code>.',
              '<code>(HEAD -> main)</code> is a marker, not part of the ID.'
            ],
            end: 'It would show 8993187, the first seven characters of the ID.',
            trap: 'Option C takes the last seven characters. Option D is the full ID, which the short form does not print. Options A and B take the marker for the ID.'
          },
          {
            stem: '<p>Ravi\'s essay repository gives:</p>' +
              code('$ git log --oneline\n6c8aeab (HEAD -> main) Add conclusion\n75e7c98 Add chapter two\n67f2592 Fix typo\n213b2e8 Add chapter one\n9693c1c Add title') +
              '<p class="ask">Which commit is the parent of <i>Add chapter two</i>?</p>',
            opts: [
              'Add conclusion',
              'Fix typo',
              'Add chapter one',
              'Add title',
              'It has no parent.'
            ],
            ans: 1,
            sol: [
              'The parent of a commit is the commit made just before it.',
              'The log is newest first, so the commit just before <i>Add chapter two</i> is the line below it.',
              'The line below it is <i>Fix typo</i>.'
            ],
            end: 'The parent of Add chapter two is Fix typo.',
            trap: 'Option A is the line above, a commit made after it. Options C and D are older commits, but not the one just before. Option E fits only the last line of the log.'
          },
          {
            stem: '<p>Zoe\'s <code>git log --oneline</code> prints six commits. The message <i>Fix typo</i> is on the third line from the top.</p><p class="ask">How many commits were made before <i>Fix typo</i>?</p>',
            opts: [
              c('0'),
              c('1'),
              c('2'),
              c('3'),
              c('4')
            ],
            ans: 3,
            sol: [
              'The log is newest first, so the commits below a line are older.',
              'Six lines, and <i>Fix typo</i> is the third: there are 2 lines above it and 3 below it.',
              'The 3 lines below were made before it.'
            ],
            end: '3 commits were made before Fix typo.',
            trap: 'Option C counts the two lines above it, which were made after it. Option E counts <i>Fix typo</i> itself together with the three below it.'
          }
        ]
      },
      {
        title: "A commit does not change",
        lead: "Editing a file after a commit never alters the commit.",
        key: [],
        work:
          '<p class="problem">After her third commit, Ana adds <i>rice</i> to <code>shopping.txt</code>. What happens to the commits she already has, and what must she do to save the change?</p>' +
          step(1, "Edit the file",
            '<p>She adds a line and checks with <code>git status</code>, then looks at the log.</p>' +
            code('$ git status\nOn branch main\nChanges not staged for commit:\n  (use "git add <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes in working directory)\n\tmodified:   shopping.txt\n\nno changes added to commit (use "git add" and/or "git commit -a")\n\n$ git log --oneline\n8993187 (HEAD -> main) Add bread\n55f0f29 Add eggs\n9207e1d Add shopping list') +
            '<p>Git notices that the file is modified, but the log is the same. A commit is a snapshot of one moment, and an edit made later does not reach back into it.</p>') +
          step(2, "Save the new version as a new commit",
            '<p>She chooses the file and commits it.</p>' +
            code('$ git add shopping.txt\n$ git commit -m "Add rice"\n[main 9df8037] Add rice\n 1 file changed, 1 insertion(+)\n\n$ git log --oneline\n9df8037 (HEAD -> main) Add rice\n8993187 Add bread\n55f0f29 Add eggs\n9207e1d Add shopping list') +
            '<p>The old commits are still there, each holding the list as it was then. History only grows, at the top.</p>') +
          step(3, "Commit again with nothing new",
            '<p>Now the list in the folder matches the last commit. If she commits again, Git has nothing to save.</p>' +
            code('$ git commit -m "Add rice again"\nOn branch main\nnothing to commit, working tree clean') +
            '<p>Git does not make empty commits. "Working tree clean" means the files match the last commit.</p>') +
          '<p class="answer">Answer: <mark>the earlier commits do not change; she runs git add shopping.txt and git commit -m "Add rice" to save the edit as a new commit</mark></p>' +
          aside("Watch out", 'Editing a file does not save it in Git. Until you add and commit, the change exists only in the folder.'),
        questions: [
          {
            stem: '<p>Jo committed <code>notes.txt</code> with the line <i>Call Sam</i>. Later he changed that line to <i>Call Sam at five</i> and has not run any Git command since.</p><p class="ask">What does the commit hold?</p>',
            opts: [
              'The line <i>Call Sam at five</i>.',
              'Both versions of the line.',
              'Nothing, until he runs <code>git status</code>.',
              'The line <i>Call Sam</i>, as it was when he committed.',
              'The line <i>Call Sam</i>, but only until he saves the file.'
            ],
            ans: 3,
            sol: [
              'A commit is a snapshot of the files at the moment it was made.',
              'The edit came afterwards, so it is not in the snapshot.',
              'The commit still holds <i>Call Sam</i>.'
            ],
            end: 'The commit holds the line Call Sam, as it was when he committed.',
            trap: 'Option A believes an edit changes the commit. Option B believes Git keeps both versions in one commit. Option E suggests the snapshot is temporary; a commit stays as it is.'
          },
          {
            stem: '<p>Mara committed <code>todo.txt</code>, then added a line to it and ran <code>git status</code>.</p><p class="ask">What does Git report?</p>',
            opts: [
              'Nothing to commit, working tree clean.',
              'The file <code>todo.txt</code> is modified and the change is not committed.',
              'The file <code>todo.txt</code> is untracked.',
              'The last commit now holds the new line.',
              'The new line has been saved in a new commit.'
            ],
            ans: 1,
            sol: [
              'The file was committed before, so Git knows it.',
              'Its contents now differ from the last commit, so Git lists it as <code>modified</code>.',
              'No new commit exists until she makes one.'
            ],
            end: 'Git reports that todo.txt is modified and the change is not committed.',
            trap: 'Option A is what Git says when the files match the last commit. Option C is for files Git has never seen. Options D and E suppose Git commits edits by itself.'
          },
          {
            stem: '<p>Tom has just made a commit, and the files are exactly as they were committed. He runs <code>git commit -m "Update"</code> again.</p><p class="ask">What happens?</p>',
            opts: [
              'Git makes a commit with no changes in it.',
              'Git replaces the last commit with a new one.',
              'Git prints <code>nothing to commit, working tree clean</code> and makes no commit.',
              'Git asks him to type the message again.',
              'Git makes a commit that holds all the files a second time.'
            ],
            ans: 2,
            sol: [
              'The files match the last commit, so there is nothing new to save.',
              'Git does not make empty commits.',
              'It prints <code>nothing to commit, working tree clean</code> and the log stays as it was.'
            ],
            end: 'Git prints nothing to commit, working tree clean and makes no commit.',
            trap: 'Options A and E suppose that every <code>git commit</code> adds a commit. Option B supposes that a commit replaces the last one; it only adds.'
          },
          {
            stem: '<p>Lena\'s <code>git log --oneline</code> shows three commits. She edits a file, adds it and commits it. Then she runs <code>git log --oneline</code> again.</p><p class="ask">What does the second log show?</p>',
            opts: [
              'Three commits, with the top one rewritten to include the edit.',
              'Four commits, with the new one at the bottom.',
              'Three commits, exactly the same as before.',
              'Four commits, but the older three now hold the edit as well.',
              'Four commits, with the new one at the top and the three older ones unchanged below it.'
            ],
            ans: 4,
            sol: [
              'Committing adds a commit and never rewrites one.',
              'The log is newest first, so the new commit is at the top.',
              'The three older commits are unchanged below it.'
            ],
            end: 'The log shows four commits, with the new one at the top and the older three unchanged below it.',
            trap: 'Option A believes a commit is rewritten and option D that the edit spreads to older commits. Option B puts the new commit at the bottom, but the log is newest first. Option C forgets that the commit was made.'
          },
          {
            stem: '<p>Omar edited <code>soup.txt</code>, which is already in his repository, and ran <code>git commit -m "Update soup"</code>. Git printed:</p>' +
              code('On branch main\nChanges not staged for commit:\n  (use "git add <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes in working directory)\n\tmodified:   soup.txt\n\nno changes added to commit (use "git add" and/or "git commit -a")') +
              '<p class="ask">Why was nothing committed?</p>',
            opts: [
              'He never ran <code>git add soup.txt</code>, so no change was chosen for the commit.',
              'Git only commits a file once a day.',
              'He forgot to run <code>git init</code>.',
              'The file is too small to be committed.',
              'A commit message cannot start with the word <i>Update</i>.'
            ],
            ans: 0,
            sol: [
              'Git lists <code>soup.txt</code> under <code>Changes not staged for commit</code>.',
              'It means the edit exists in the folder, but nothing has chosen it for a commit.',
              '<code>git add soup.txt</code> chooses it, and then the commit works.'
            ],
            end: 'He never ran git add soup.txt, so no change was chosen for the commit.',
            trap: 'Option C ignores that the repository already exists, since Git printed a status for it. Options B, D and E invent rules that Git does not have.'
          }
        ]
      }
    ]
  });
})();
