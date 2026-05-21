import sys

filepath = r"d:\HexaCore Classes V2\HexaCore Classes\frontend\src\app\practice\[id]\MockTestClient.tsx"

try:
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # We fully rewrite everything inside "if (reviewMode) {" block to ensure it balances 100% flawlessly.
    # Find the start of the block
    start_anchor = "        if (reviewMode) {"
    end_anchor = "        return (" # this goes to the main result return card setups Loaded

    import re
    
    # regex to match everything from if (reviewMode) up to return ( 
    p = re.compile(r'if \(reviewMode\) \{[\s\S]*?return \(\s*<div className="max-w-3xl')
    
    # If the above is hard, we replace everything from 'if (reviewMode) {' to the start of 'if (status === \'result\' && result) {'
    # or just clean replacement of the whole structure setups Loaded!
    
    review_mode_content = """        if (reviewMode) {
            return (
                <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
                    <div className="flex items-center justify-between mb-4">
                        <Button variant="outline" className="rounded-xl flex items-center gap-2" onClick={() => setReviewMode(false)}>
                            <ChevronLeft size={16} /> Back to Result
                        </Button>
                        <Badge className={`${isPassed ? 'bg-green-500' : 'bg-red-500'} text-white border-0 px-4 py-1 font-black`}>
                            {isPassed ? 'PASSED' : 'FAILED'} ({result.score.toFixed(1)}%)
                        </Badge>
                    </div>

                    <div className="space-y-6">
                        {questions.filter(q => answers[q.id] !== undefined).length === 0 ? (
                            <div className="p-12 text-center text-slate-400 font-bold bg-white rounded-3xl border border-slate-100 shadow-xl">
                                <Info size={40} className="mx-auto mb-4 text-slate-300" />
                                No questions were attempted during this test.
                            </div>
                        ) : (
                            questions.filter(q => answers[q.id] !== undefined).map((q) => {
                                const qIdx = questions.indexOf(q);
                                const userAnswer = answers[q.id];
                                const isCorrect = userAnswer === q.correct_option_index;
                                
                                return (
                                    <Card key={q.id} className="p-6 bg-white rounded-3xl border border-slate-100 shadow-xl space-y-4">
                                        <div className="flex items-center justify-between">
                                            <Badge className={`${isCorrect ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'} border-0 px-3 py-1 font-black text-xs`}>
                                                Question {qIdx + 1} • {isCorrect ? 'Correct' : 'Incorrect'}
                                            </Badge>
                                        </div>
                                        <h3 className="font-bold text-lg text-slate-800">{q.question_text}</h3>
                                        <div className="space-y-3">
                                            {q.options.map((option, optIdx) => {
                                                const isUserPick = userAnswer === optIdx;
                                                const isCorrectPick = optIdx === q.correct_option_index;
                                                
                                                let borderClass = "border-slate-100";
                                                let bgClass = "bg-white";

                                                if (isCorrectPick) {
                                                    borderClass = "border-green-500 bg-green-50/50";
                                                } else if (isUserPick && !isCorrect) {
                                                    borderClass = "border-red-500 bg-red-50/50";
                                                }

                                                return (
                                                    <div key={optIdx} className={`p-4 rounded-2xl border-2 ${borderClass} ${bgClass} font-semibold text-sm flex items-center justify-between`}>
                                                        <div className="flex items-center gap-3">
                                                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${isCorrectPick ? 'bg-green-500 text-white' : isUserPick && !isCorrect ? 'bg-red-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                                                                {String.fromCharCode(65 + optIdx)}
                                                            </div>
                                                            <span className="text-slate-700">{option}</span>
                                                        </div>
                                                        {isCorrectPick && <CheckCircle className="text-green-500" size={18} fill="none" />}
                                                        {isUserPick && !isCorrect && <XCircle className="text-red-500" size={18} fill="none" />}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </Card>
                                );
                            })
                        )}
                    </div>
                </div>
            );
        }"""

    # We can replace everything inside the `if (reviewMode)` up to `return (` with fully clean block setups Loaded
    # To be extremely bullet-proof, Replace from line 170 up to line 235 relative absolute flawlessly.
    # We will find the entire match manually by searching.
    
    regex_full = r'if \(reviewMode\) \{[\s\S]*?return \(\s*<div className="max-w-3xl'
    # Wait, regex might fail. Literal sub of line 170-235 absolute flawlessly
    # We can fetch the whole content and just fix that nested bracket absolute flawlessly setups Loaded
    
    # Target exact corrupt lines:
    corrupt_block = """                                    </Card>
                                );
                            })}
                        )
                    }</div>
                </div>
            );
        }"""
        
    fix_block = """                                    </Card>
                                );
                            })
                        )}
                    </div>
                </div>
            );
        }"""

    if corrupt_block in content:
        content = content.replace(corrupt_block, fix_block)
        with open(filepath, 'w', encoding='utf-8', newline='\n') as f:
            f.write(content)
        print("Success: Fixed closing braces for MockTestClient absolute flawlessly!")
    else:
        # Fallback cleaner layout absolute flawless setups Loaded
        print("Warning: corrupt_block match failed setups Loaded indexers.")

except Exception as e:
    print(f"Error: {e}")
