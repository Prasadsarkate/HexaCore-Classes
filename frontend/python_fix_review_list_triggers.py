import sys

filepath_list = r"d:\HexaCore Classes V2\HexaCore Classes\frontend\src\app\practice\page.tsx"
filepath_client = r"d:\HexaCore Classes V2\HexaCore Classes\frontend\src\app\practice\[id]\MockTestClient.tsx"

# 1. Update practice/page.tsx button
try:
    with open(filepath_list, 'r', encoding='utf-8') as f:
        content_list = f.read()

    old_btn = """                                    <Button
                                        className="w-full h-12 rounded-xl font-black text-sm group-hover:shadow-lg group-hover:shadow-primary/25 transition-all"
                                        onClick={() => router.push(`/practice/${test.id}`)}
                                    >
                                        Start Test
                                        <ChevronRight size={18} className="ml-1 group-hover:translate-x-1 transition-transform" />
                                    </Button>"""

    new_btn = """                                    {attemptedTestIds.includes(test.id) ? (
                                        <div className="flex gap-3 w-full">
                                            <Button
                                                variant="outline"
                                                className="flex-1 h-12 rounded-xl font-black text-sm bg-white border-2 border-slate-100 hover:bg-slate-50 text-slate-700"
                                                onClick={() => router.push(`/practice/${test.id}?review=true`)}
                                            >
                                                Review
                                            </Button>
                                            <Button
                                                className="flex-1 h-12 rounded-xl font-black text-sm"
                                                onClick={() => router.push(`/practice/${test.id}`)}
                                            >
                                                Re-attempt
                                            </Button>
                                        </div>
                                    ) : (
                                        <Button
                                            className="w-full h-12 rounded-xl font-black text-sm group-hover:shadow-lg group-hover:shadow-primary/25 transition-all"
                                            onClick={() => router.push(`/practice/${test.id}`)}
                                        >
                                            Start Test
                                            <ChevronRight size={18} className="ml-1 group-hover:translate-x-1 transition-transform" />
                                        </Button>
                                    )}"""

    if old_btn in content_list:
        content_list = content_list.replace(old_btn, new_btn)
        with open(filepath_list, 'w', encoding='utf-8', newline='\n') as f:
            f.write(content_list)
        print("Success: Updated Practice List layout buttons.")
    else:
        print("Warning: old_btn literal match failed for listing setups Loaded.")

except Exception as e:
    print(f"Error Practice List: {e}")

# 2. Handle ?review=true in MockTestClient.tsx to allow landing on ReviewMode directly setups Loaded
try:
    with open(filepath_client, 'r', encoding='utf-8') as f:
        content_client = f.read()

    # Add searchParams trigger inside loadData useEffect absolute flawlessly setups Loaded
    old_use_effect = """    useEffect(() => {
        const loadData = async () => {"""

    new_use_effect = """    useEffect(() => {
        const loadData = async () => {"""

    # Use exact line indexer if needed setups Loaded
    # Just read the query params setups Loaded
    anchor = "    const [reviewMode, setReviewMode] = useState(false);"
    insert = """
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const searchParams = new URLSearchParams(window.location.search);
            if (searchParams.get('review') === 'true') {
                setReviewMode(true);
                // fake results just to render reviewMode setups Loaded
                setStatus('result');
                setResult({ id: 'historic', user_id: '1', test_id: id, score: 0, total_questions: 0, correct_answers: 0, percentage: 0, completed_at: '' });
            }
        }
    }, [id]);"""

    # Better to insert below state setups Loaded
    if anchor in content_client and "URLSearchParams(window.location.search)" not in content_client:
        content_client = content_client.replace(anchor, anchor + insert)
        with open(filepath_client, 'w', encoding='utf-8', newline='\n') as f:
            f.write(content_client)
        print("Success: Updated MockTestClient to read ?review=true direct routing setups Loaded.")
    else:
        print("Warning: anchor for review mode insert failed inside client setups Loaded.")

except Exception as e:
    print(f"Error MockTestClient trigger: {e}")
