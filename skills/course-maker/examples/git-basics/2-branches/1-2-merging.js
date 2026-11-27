(function () {
  var step = MA.step, aside = MA.aside, code = MA.code, c = MA.c;
  function seq() { return [].slice.call(arguments).map(c).join(", then "); }
  MA.lesson("merging", {
    intro:
      '<p class="lead">Merging brings the commits of one branch into another.</p>' +
      '<p>When a line of work is finished, its commits have to join the main line again. You do that with <code>git merge</code>, run on the branch that should receive the work. The other branch is not changed.</p>' +
      '<p>A merge ends in one of three ways. Git may only move a label forward. Git may make a new commit that joins the two lines. Or Git may stop, because both branches changed the same lines and it cannot choose between them. In this lesson you meet all three.</p>',
    kps: [
      {
        title: "A merge that moves a label",
        lead: "When one branch is simply ahead of the other, merging only moves a label.",
        key: ["what-a-branch-is"],
        work:
          '<p class="problem">Ana\'s <code>ideas</code> branch is one commit ahead of <code>main</code>, and <code>main</code> has no new commits of its own. How does she bring the work into <code>main</code>?</p>' +
          step(1, "Look at the branches",
            code('$ git log --oneline --all\nb3f5fb5 (ideas) Add Plan trip\n5d320d0 (HEAD -> main) Add Call Sam\n6a644e2 Add todo list') +
            '<p>She is on <code>main</code>. <code>ideas</code> has one commit more, and the commit under it is the one <code>main</code> points to. So <code>ideas</code> already holds everything that <code>main</code> holds.</p>') +
          step(2, "Merge it into main",
            '<p>She runs <code>git merge</code> on the branch that receives the work, naming the branch that brings it.</p>' +
            code('$ git merge ideas\nUpdating 5d320d0..b3f5fb5\nFast-forward\n todo.txt | 1 +\n 1 file changed, 1 insertion(+)') +
            '<p><code>Fast-forward</code> means that Git made no new commit. It moved the label <code>main</code> forward to the commit that <code>ideas</code> points to.</p>') +
          step(3, "Check and tidy up",
            code('$ git log --oneline\nb3f5fb5 (HEAD -> main, ideas) Add Plan trip\n5d320d0 Add Call Sam\n6a644e2 Add todo list\n\n$ git branch -d ideas\nDeleted branch ideas (was b3f5fb5).') +
            '<p>Both labels are on the same commit now. <code>git branch -d ideas</code> deletes the label <code>ideas</code> and nothing else: the commits stay, and <code>main</code> holds them.</p>') +
          '<p class="answer">Answer: <mark>she stays on main and runs git merge ideas; Git fast-forwards main, and git branch -d ideas removes the label</mark></p>' +
          aside("Watch out", 'The merge changes the branch you are on. If Ana were on <code>ideas</code> and ran <code>git merge main</code>, Git would print <code>Already up to date.</code> and <code>main</code> would still lack the commit.'),
        questions: [
          {
            stem: '<p>Yan\'s <code>main</code> points to commit B. His branch <code>feature</code> has two more commits after B, and <code>main</code> has no commits after B. He is on <code>main</code> and runs <code>git merge feature</code>.</p><p class="ask">What does Git do?</p>',
            opts: [
              'It moves <code>main</code> forward to the last commit of <code>feature</code> and makes no new commit.',
              'It makes a new commit with two parents.',
              'It stops with a conflict.',
              'It deletes <code>feature</code>.',
              'It makes two new commits on <code>main</code> that copy the two from <code>feature</code>.'
            ],
            ans: 0,
            sol: [
              '<code>feature</code> already holds every commit that <code>main</code> holds, and more.',
              'So Git only has to move the label <code>main</code> forward. This is a fast-forward.',
              'No new commit is made, and <code>feature</code> stays where it was.'
            ],
            end: 'Git moves main forward to the last commit of feature and makes no new commit.',
            trap: 'Option B is what happens when both branches have new commits. Option C needs the same lines to change on both branches. Option D confuses merging with deleting. Option E supposes that Git copies commits.'
          },
          {
            stem: '<p>Mia is on <code>feature</code>. She wants the commits of <code>feature</code> to end up in <code>main</code>.</p><p class="ask">Which commands do that?</p>',
            opts: [
              seq('git merge main', 'git switch main'),
              seq('git branch -d feature', 'git merge feature'),
              seq('git switch feature', 'git merge main'),
              seq('git switch main', 'git merge feature'),
              seq('git switch main', 'git merge main')
            ],
            ans: 3,
            sol: [
              'A merge changes the branch you are on, so she must move to <code>main</code> first.',
              'Then <code>git merge feature</code> brings the commits of <code>feature</code> into it.'
            ],
            end: 'She switches to main, then merges feature.',
            trap: 'Options A and C merge <code>main</code> into <code>feature</code>, which is the other direction. Option B deletes the branch first, and Git refuses to delete a branch that is not yet merged and is the one she is on. Option E merges <code>main</code> into itself, which does nothing.'
          },
          {
            stem: '<p>Pau is on <code>main</code> and merges a branch called <code>extras</code>. Git prints:</p>' +
              code('$ git merge extras\nUpdating 6864b47..c2273fd\nFast-forward\n list.txt | 2 ++\n 1 file changed, 2 insertions(+)') +
              '<p class="ask">What does <code>Fast-forward</code> tell him?</p>',
            opts: [
              'The merge stopped on a conflict.',
              'Git moved <code>main</code> forward and made no merge commit.',
              'Git made a merge commit with two parents.',
              'Git copied the two new lines into a new branch.',
              'Git deleted <code>extras</code> after merging it.'
            ],
            ans: 1,
            sol: [
              '<code>Fast-forward</code> means that the branch he was on could simply be moved forward.',
              '<code>Updating 6864b47..c2273fd</code> shows the move: from the old commit to the newest commit of <code>extras</code>.',
              'No merge commit is made, and <code>extras</code> still exists.'
            ],
            end: 'Git moved main forward and made no merge commit.',
            trap: 'Option A describes a conflict, which prints <code>CONFLICT</code>. Option C describes the other kind of merge, which prints <code>Merge made by</code>. Options D and E invent actions: Git neither copies lines into a branch nor deletes the merged branch.'
          },
          {
            stem: '<p>Jo merged <code>feature</code> into <code>main</code> and does not need the name <code>feature</code> any more.</p><p class="ask">Which command deletes the branch <code>feature</code>?</p>',
            opts: [
              c('git delete feature'),
              c('git switch -d feature'),
              c('git merge -d feature'),
              c('git commit -d feature'),
              c('git branch -d feature')
            ],
            ans: 4,
            sol: [
              'Branches are made and removed with <code>git branch</code>.',
              'The option <code>-d</code> deletes the branch, and it refuses if the branch is not merged.',
              '<code>git delete</code> is not a Git command, and the others use <code>-d</code> for something else or not at all.'
            ],
            end: 'The command is git branch -d feature.',
            trap: 'Option A is not a Git command. Option B moves to <code>feature</code> in a detached state instead of deleting it. Options C and D are not valid options of their commands.'
          },
          {
            stem: '<p>Ravi is on <code>main</code> and runs <code>git branch -d trial</code>. Git prints:</p>' +
              code('error: The branch \'trial\' is not fully merged.\nIf you are sure you want to delete it, run \'git branch -D trial\'.') +
              '<p class="ask">What does this tell him?</p>',
            opts: [
              'He has spelled the name of the branch wrong.',
              'Only the branch <code>main</code> may be used to delete branches.',
              'The branch <code>trial</code> has commits that are not in <code>main</code> yet, so deleting it could lose them.',
              'The branch <code>trial</code> has no commits.',
              'He must switch to <code>trial</code> before deleting it.'
            ],
            ans: 2,
            sol: [
              '<code>git branch -d</code> deletes a branch only when its commits are already in the branch you are on.',
              'Here some commits of <code>trial</code> are not in <code>main</code>.',
              'Deleting the label could leave them with no name, so Git refuses unless he forces it with <code>-D</code>.'
            ],
            end: 'The branch trial has commits that are not in main yet, so deleting it could lose them.',
            trap: 'Option A would print a different error, saying that no branch exists. Option B invents a rule. Option D is the opposite of the message. Option E would not help: a branch cannot be deleted while you are on it.'
          }
        ]
      },
      {
        title: "A merge that makes a commit",
        lead: "When both branches have new commits, a merge joins them with a commit of its own.",
        key: ["what-a-branch-is"],
        work:
          '<p class="problem">Ana\'s <code>main</code> and <code>trip</code> branches have each gained a commit that the other lacks. They changed different files. How does she bring <code>trip</code> into <code>main</code>?</p>' +
          step(1, "See that neither is ahead",
            code('$ git log --oneline --graph --all\n* 0dde0c6 (HEAD -> main) Add Call Sam\n| * f9f1741 (trip) Add trip plan\n|/  \n* 6a644e2 Add todo list') +
            '<p>Neither branch holds the commit of the other, so Git cannot just move a label.</p>') +
          step(2, "Merge",
            '<p>She is on <code>main</code> and runs the merge. In a terminal Git opens your text editor with the message <i>Merge branch \'trip\'</i> ready. Save and close the editor to accept it. To skip the editor, add <code>--no-edit</code>.</p>' +
            code('$ git merge trip\nMerge made by the \'ort\' strategy.\n trip.txt | 1 +\n 1 file changed, 1 insertion(+)\n create mode 100644 trip.txt') +
            '<p>This time Git made a new commit, called a merge commit. The text <i>ort</i> is the name of the method Git used to combine the changes.</p>') +
          step(3, "Look at the result",
            code('$ git log --oneline --graph\n*   c323083 (HEAD -> main) Merge branch \'trip\'\n|\\  \n| * f9f1741 (trip) Add trip plan\n* | 0dde0c6 Add Call Sam\n|/  \n* 6a644e2 Add todo list\n\n$ git log -1\ncommit c323083c64b8f659982f5ba79b2342fc47a65e9a (HEAD -> main)\nMerge: 0dde0c6 f9f1741\nAuthor: Ana <ana@example.com>\nDate:   Wed Nov 15 01:13:20 2023 +0000\n\n    Merge branch \'trip\'\n\n$ ls\ntodo.txt\ntrip.txt') +
            '<p>The merge commit has two parents, and the <code>Merge:</code> line shows them. The folder now holds the files of both branches. Only <code>main</code> moved: <code>trip</code> still points to <i>Add trip plan</i>.</p>') +
          '<p class="answer">Answer: <mark>git merge trip, run on main, makes a merge commit with two parents; main then holds the work of both branches</mark></p>' +
          aside("Watch out", 'A merge adds a commit but never rewrites the commits that were already there. Both lines of history stay in the log.'),
        questions: [
          {
            stem: '<p>Kai\'s story repository looks like this. He is on <code>main</code>, and the two branches changed different files.</p>' +
              code('$ git log --oneline --graph --all\n* 6a1bbe2 (HEAD -> main) Add cover\n| * a76073c (chapters) Write chapter two\n| * f564c57 Write chapter one\n|/  \n* 4a8854f Start story') +
              '<p>He runs <code>git merge chapters</code>.</p><p class="ask">What does Git do?</p>',
            opts: [
              'It moves <code>main</code> forward to <i>Write chapter two</i>.',
              'Nothing happens, because the branches differ.',
              'It deletes <code>chapters</code> and keeps <code>main</code>.',
              'It stops with a conflict.',
              'It makes a new commit that joins the two lines, with <i>Add cover</i> and <i>Write chapter two</i> as its parents.'
            ],
            ans: 4,
            sol: [
              '<code>main</code> has <i>Add cover</i>, which <code>chapters</code> lacks, so a fast-forward is not possible.',
              'The branches changed different files, so there is no conflict.',
              'Git makes a merge commit whose two parents are the tips of the two branches.'
            ],
            end: 'Git makes a new commit that joins the two lines, with Add cover and Write chapter two as its parents.',
            trap: 'Option A is a fast-forward, which needs <code>main</code> to be behind. Option B supposes Git cannot merge diverged branches. Option C confuses merging with deleting. Option D needs both branches to change the same lines.'
          },
          {
            stem: '<p>After merging <code>chapters</code> into <code>main</code>, Kai ran <code>git log -1</code>:</p>' +
              code('commit cc9194773755d5a466e433529ffd5a413068142c (HEAD -> main)\nMerge: 6a1bbe2 a76073c\nAuthor: Kai <kai@example.com>\nDate:   Wed Nov 15 01:13:20 2023 +0000\n\n    Merge branch \'chapters\'') +
              '<p class="ask">What does the <code>Merge:</code> line show?</p>',
            opts: [
              'The two files that were merged.',
              'The two parents of the merge commit.',
              'The two people who made the changes.',
              'The names of the two branches.',
              'The two lines that conflicted.'
            ],
            ans: 1,
            sol: [
              'A merge commit joins two lines of history, so it has two parents.',
              'The <code>Merge:</code> line shows the short IDs of those two commits.',
              'They are the commits that <code>main</code> and <code>chapters</code> pointed to before the merge.'
            ],
            end: 'The Merge: line shows the two parents of the merge commit.',
            trap: 'Option A and option E suppose that the line lists file contents; it lists commits. Option C reads IDs as names of people. Option D reads them as branch names, but they are commit IDs.'
          },
          {
            stem: '<p>Before the merge, Kai\'s <code>main</code> held <code>story.txt</code> and <code>cover.txt</code>. His <code>chapters</code> branch held <code>story.txt</code>, <code>ch1.txt</code> and <code>ch2.txt</code>. He merged <code>chapters</code> into <code>main</code>, and the merge made a merge commit.</p><p class="ask">Which files does <code>ls</code> list on <code>main</code> now?</p>',
            opts: [
              c('cover.txt') + ' and ' + c('story.txt'),
              c('ch1.txt') + ', ' + c('ch2.txt') + ' and ' + c('story.txt'),
              c('ch1.txt') + ' and ' + c('ch2.txt') + ' only',
              c('cover.txt') + ', ' + c('story.txt') + ', ' + c('ch1.txt') + ' and ' + c('ch2.txt'),
              c('cover.txt') + ', ' + c('ch1.txt') + ' and ' + c('ch2.txt') + ', but not ' + c('story.txt')
            ],
            ans: 3,
            sol: [
              'A merge commit holds the work of both branches.',
              '<code>main</code> keeps <code>story.txt</code> and <code>cover.txt</code>, and gains <code>ch1.txt</code> and <code>ch2.txt</code> from <code>chapters</code>.',
              'Nothing was removed, so all four files are there.'
            ],
            end: 'The folder lists cover.txt, story.txt, ch1.txt and ch2.txt.',
            trap: 'Option A forgets the files that came in. Option B forgets the files that <code>main</code> already had. Option C keeps only the new ones. Option E drops a file that both branches share.'
          },
          {
            stem: '<p>Kai merged <code>chapters</code> into <code>main</code>, with a merge commit. He then runs <code>git branch</code>.</p><p class="ask">What has happened to the branch <code>chapters</code>?</p>',
            opts: [
              'It still exists and still points to <i>Write chapter two</i>. Only <code>main</code> moved.',
              'Git deleted it, because it was merged.',
              'It moved to the merge commit together with <code>main</code>.',
              'It was renamed <code>main</code>.',
              'It is empty now, because its commits moved to <code>main</code>.'
            ],
            ans: 0,
            sol: [
              'A merge changes the branch you are on and leaves the other branch alone.',
              '<code>chapters</code> keeps pointing to its last commit, <i>Write chapter two</i>.',
              'It can be deleted later with <code>git branch -d chapters</code>, but Git does not do it by itself.'
            ],
            end: 'It still exists and still points to Write chapter two; only main moved.',
            trap: 'Option B supposes Git tidies up by itself. Option C supposes that both labels move. Option D and option E invent changes: commits are not moved or emptied by a merge.'
          },
          {
            stem: '<p>Pia is on <code>main</code> and wants <code>git merge trip</code> to finish the merge with the message that Git has ready, without opening a text editor.</p><p class="ask">Which command does that?</p>',
            opts: [
              c('git merge --abort'),
              c('git merge --edit trip'),
              c('git merge --no-edit trip'),
              c('git merge --no-commit trip'),
              c('git merge --no-ff trip')
            ],
            ans: 2,
            sol: [
              '<code>--no-edit</code> accepts the ready message and does not open the editor.',
              '<code>--edit</code> does the opposite, and <code>--abort</code> cancels a merge in progress.',
              '<code>--no-commit</code> stops before the commit is made, so the merge is not finished.'
            ],
            end: 'The command is git merge --no-edit trip.',
            trap: 'Option A cancels instead of merging. Option B forces the editor to open. Option D leaves the merge unfinished. Option E asks for a merge commit even when a fast-forward is possible, and the editor still opens.'
          }
        ]
      },
      {
        title: "When a merge stops",
        lead: "A conflict means both branches changed the same lines and Git needs you to choose.",
        key: ["what-a-branch-is"],
        work:
          '<p class="problem">Ana\'s <code>main</code> changed the dinner line of <code>menu.txt</code> to <i>pizza</i>. Her <code>vegan</code> branch changed the same line to <i>salad</i>. What happens when she merges <code>vegan</code> into <code>main</code>, and how does she finish?</p>' +
          step(1, "The merge stops",
            code('$ git merge vegan\nAuto-merging menu.txt\nCONFLICT (content): Merge conflict in menu.txt\nAutomatic merge failed; fix conflicts and then commit the result.\n\n$ git status\nOn branch main\nYou have unmerged paths.\n  (fix conflicts and run "git commit")\n  (use "git merge --abort" to abort the merge)\n\nUnmerged paths:\n  (use "git add <file>..." to mark resolution)\n\tboth modified:   menu.txt\n\nno changes added to commit (use "git add" and/or "git commit -a")') +
            '<p>Both branches changed the same line in different ways, and Git cannot know which one is wanted. It merges what it can, stops, and lists <code>menu.txt</code> as <i>both modified</i>. The merge is half done, and she is still on <code>main</code>.</p>') +
          step(2, "Read the markers",
            code('$ cat menu.txt\n<<<<<<< HEAD\nDinner: pizza\n=======\nDinner: salad\n>>>>>>> vegan\nLunch: soup') +
            '<p>Git has written both versions into the file. Between <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> and <code>=======</code> is the line from the branch she is on, <code>main</code>. Between <code>=======</code> and <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt; vegan</code> is the line from <code>vegan</code>. The line <i>Lunch: soup</i> was changed on neither branch, so it has no markers. She edits the file so that it holds the line she wants, <i>Dinner: salad</i>, and removes the three marker lines.</p>') +
          step(3, "Mark it resolved and commit",
            code('$ git add menu.txt\n$ git commit -m "Merge branch \'vegan\'"\n[main 273881b] Merge branch \'vegan\'\n\n$ cat menu.txt\nDinner: salad\nLunch: soup') +
            '<p><code>git add</code> tells Git that the file is resolved. <code>git commit</code> then makes the merge commit. Without <code>-m</code>, an editor opens with a message ready. To give up instead, she could run <code>git merge --abort</code>: it puts everything back as it was before the merge, and the file would say <i>Dinner: pizza</i> again.</p>') +
          '<p class="answer">Answer: <mark>the merge stops with a conflict; she edits menu.txt to keep the line she wants, runs git add menu.txt and then git commit</mark></p>' +
          aside("Watch out", 'A conflict is not an error in your work. Git only asks for a decision it cannot make. Until it is resolved, <code>git commit</code> refuses and prints <code>Committing is not possible because you have unmerged files.</code>'),
        questions: [
          {
            stem: '<p>Lena is on <code>main</code> and merges a branch called <code>sun</code>. Git prints:</p>' +
              code('$ git merge sun\nAuto-merging list.txt\nCONFLICT (content): Merge conflict in list.txt\nAutomatic merge failed; fix conflicts and then commit the result.') +
              '<p class="ask">Why did the merge stop?</p>',
            opts: [
              'The file <code>list.txt</code> was deleted on one branch.',
              'The branch <code>sun</code> is not fully merged.',
              'Both branches changed the same line of <code>list.txt</code> in different ways, and Git cannot choose.',
              'Lena has changes that she has not committed.',
              'The two branches have no commit in common.'
            ],
            ans: 2,
            sol: [
              '<code>CONFLICT (content)</code> means that the contents of a file clash.',
              'Git first tried to merge <code>list.txt</code> automatically, and could not.',
              'That happens when both branches changed the same lines differently.'
            ],
            end: 'Both branches changed the same line of list.txt in different ways, and Git cannot choose.',
            trap: 'Option A would be reported differently, as a conflict about a deletion. Option B is the message of <code>git branch -d</code>. Option D would stop the merge before it starts, with a different error. Option E does not apply: the branches share a starting commit.'
          },
          {
            stem: '<p>After the merge stopped, Lena opened <code>list.txt</code>:</p>' +
              code('Milk\n<<<<<<< HEAD\nJuice\n=======\nCoffee\n>>>>>>> sun\nBread') +
              '<p>She was on <code>main</code> and merged the branch <code>sun</code>.</p><p class="ask">What does the line <i>Coffee</i> stand for?</p>',
            opts: [
              'The version of the line on the branch <code>sun</code>, which is being merged in.',
              'The version of the line on <code>main</code>, the branch she is on.',
              'A mix of both versions that Git chose.',
              'The version of the line before either branch changed it.',
              'The version of the line that Git recommends keeping.'
            ],
            ans: 0,
            sol: [
              'The part above the line of equal signs comes from the branch she is on, <code>main</code>.',
              'The part below that line comes from the branch being merged in, <code>sun</code>.',
              '<i>Coffee</i> is in the second part.'
            ],
            end: 'The line Coffee is the version on the branch sun, which is being merged in.',
            trap: 'Option B swaps the two halves. Option C supposes that Git mixed the versions; it kept both and left the choice to her. Option D describes the original line, which these markers do not show. Option E supposes that Git has a preference.'
          },
          {
            stem: '<p>The merge of <code>sun</code> stopped on a conflict in <code>list.txt</code>. Dee wants the final file to hold <i>Milk</i>, <i>Coffee</i> and <i>Bread</i>, in that order.</p><p class="ask">What should she do?</p>',
            opts: [
              'Run <code>git commit</code> at once, and let Git choose one line.',
              'Run <code>git merge --abort</code>, which keeps the merge and picks the first line.',
              'Run <code>git add list.txt</code> and leave the marker lines in the file.',
              'Delete the branch <code>sun</code>, then run <code>git commit</code>.',
              'Edit <code>list.txt</code> to hold those three lines and no marker lines, then run <code>git add list.txt</code> and <code>git commit</code>.'
            ],
            ans: 4,
            sol: [
              'Git needs her to choose, so she edits the file into the form she wants and removes the marker lines.',
              '<code>git add list.txt</code> marks the conflict as resolved.',
              '<code>git commit</code> then makes the merge commit with the file as she left it.'
            ],
            end: 'She edits list.txt to hold those three lines and no marker lines, then runs git add and git commit.',
            trap: 'Option A fails: Git refuses to commit while a file is unmerged. Option B misreads <code>--abort</code>, which cancels the whole merge. Option C commits the marker lines as if they were text. Option D does not remove the conflict.'
          },
          {
            stem: '<p>A merge stopped on a conflict, and Sam decides that he does not want to merge after all. He wants everything back as it was before he ran <code>git merge</code>.</p><p class="ask">Which command does that?</p>',
            opts: [
              c('git merge --continue'),
              c('git merge --abort'),
              c('git status'),
              c('git branch -d sun'),
              c('git commit --abort')
            ],
            ans: 1,
            sol: [
              '<code>git merge --abort</code> cancels a merge that is in progress and restores the files and the branch.',
              '<code>git merge --continue</code> would try to finish the merge, which still has an unresolved conflict.',
              '<code>git status</code> only shows the state, and <code>git commit</code> has no <code>--abort</code> option.'
            ],
            end: 'The command is git merge --abort.',
            trap: 'Option A goes forward, not back. Option C only shows the state of the merge. Option D tries to delete the branch, which is not the same as cancelling. Option E is not a valid option.'
          },
          {
            stem: '<p>Ola merged <code>feature</code> into <code>main</code>. The branches had changed three files, <code>a.txt</code>, <code>b.txt</code> and a new <code>new.txt</code>, and only <code>b.txt</code> clashed. Git printed <code>CONFLICT (content): Merge conflict in b.txt</code>. Then she ran <code>git status</code>:</p>' +
              code('On branch main\nYou have unmerged paths.\n  (fix conflicts and run "git commit")\n  (use "git merge --abort" to abort the merge)\n\nChanges to be committed:\n\tmodified:   a.txt\n\tnew file:   new.txt\n\nUnmerged paths:\n  (use "git add <file>..." to mark resolution)\n\tboth modified:   b.txt\n') +
              '<p class="ask">What does she have to do for <code>a.txt</code> and <code>new.txt</code>?</p>',
            opts: [
              'Edit both files to remove marker lines.',
              'Run <code>git add</code> on both, since Git left them untouched.',
              'Run <code>git merge feature</code> again for each of them.',
              'Nothing: Git merged them and staged them, so only <code>b.txt</code> needs her attention.',
              'Delete both files, because the merge failed.'
            ],
            ans: 3,
            sol: [
              'Git merges every file it can and stops only for the files that clash.',
              '<code>a.txt</code> and <code>new.txt</code> are under <i>Changes to be committed</i>: merged and already staged.',
              'Only <code>b.txt</code>, under <i>Unmerged paths</i>, needs a decision.'
            ],
            end: 'She has to do nothing: Git merged them and staged them, so only b.txt needs her attention.',
            trap: 'Option A looks for markers in files that had no clash. Option B supposes that Git left them unstaged, but the status lists them as staged. Option C repeats the command that has already run. Option E would throw away good work.'
          }
        ]
      }
    ]
  });
})();
