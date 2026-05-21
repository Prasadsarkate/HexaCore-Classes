"use client";

import React, { useState, useEffect } from "react";
import {
    Cpu,
    Plus,
    Trash2,
    CheckCircle2,
    XCircle,
    Key,
    RefreshCw,
    Zap,
    FileText,
    HelpCircle,
    AlertCircle,
    Save
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
    getAiConfigs,
    createAiConfig,
    updateAiConfig,
    deleteAiConfig,
    triggerAiTask,
    testAiConnection,
    getAutomationStatus
} from "@/services/api";
import { toast } from "sonner";

interface AiConfig {
    id?: string;
    provider: string;
    api_key: string;
    task_type: "ARTICLE" | "TEST" | "BOTH";
    is_active: boolean;
    last_used_at?: string;
    created_at?: string;
}

const AdminAiAutomation = () => {
    const [configs, setConfigs] = useState<AiConfig[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [formData, setFormData] = useState<AiConfig>({
        provider: "Gemini",
        api_key: "",
        task_type: "BOTH",
        is_active: true,
    });

    // Dynamic count states
    const [articleCount, setArticleCount] = useState(1);
    const [testCount, setTestCount] = useState(1);
    const [testQuestionCount, setTestQuestionCount] = useState(10); // Questions per test

    // AI Generation Settings (Mode: auto/manual, Topic: string)
    const [articleSettings, setArticleSettings] = useState({ mode: 'auto' as 'auto' | 'manual', topic: '' });
    const [testSettings, setTestSettings] = useState({ mode: 'auto' as 'auto' | 'manual', topic: '' });

    // Prompt Customization
    const [platformName, setPlatformName] = useState("HexaCore Classes");
    const [customInstructions, setCustomInstructions] = useState("");

    // Progress tracking state
    const [activeTask, setActiveTask] = useState<{
        taskId: string;
        type: "articles" | "tests";
        total: number;
        current: number;
        status: string;
        completed: boolean;
        error?: string;
    } | null>(null);

    useEffect(() => {
        fetchConfigs();
    }, []);

    const fetchConfigs = async () => {
        try {
            setIsLoading(true);
            const data = await getAiConfigs();
            setConfigs(data);
        } catch (error) {
            toast.error("Failed to fetch AI configurations");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (formData.id) {
                await updateAiConfig(formData.id, formData);
                toast.success("Configuration updated");
            } else {
                await createAiConfig(formData);
                toast.success("New AI Key added");
            }
            setIsAdding(false);
            setFormData({ provider: "Gemini", api_key: "", task_type: "BOTH", is_active: true });
            fetchConfigs();
        } catch (error) {
            toast.error("Failed to save configuration");
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this AI key?")) return;
        try {
            await deleteAiConfig(id);
            toast.success("Configuration deleted");
            fetchConfigs();
        } catch (error) {
            toast.error("Failed to delete configuration");
        }
    };

    const toggleStatus = async (config: AiConfig) => {
        try {
            const updated = { ...config, is_active: !config.is_active };
            await updateAiConfig(config.id!, updated);
            fetchConfigs();
        } catch (error) {
            toast.error("Failed to update status");
        }
    };

    const triggerAutomation = async (type: "articles" | "tests") => {
        const count = type === 'articles' ? articleCount : testCount;
        const settings = type === 'articles' ? articleSettings : testSettings;
        const topic = settings.mode === 'manual' ? settings.topic : undefined;

        try {
            let finalInstructions = customInstructions;
            if (type === 'tests') {
                finalInstructions += `\n\n[IMPORTANT PROMPT]: Generate EXACTLY ${testQuestionCount} independent questions for this mock test. Avoid defaulting to 5.`;
            }
            const response = await triggerAiTask(type, count, platformName, finalInstructions, topic);
            if (response.taskId) {
                setActiveTask({
                    taskId: response.taskId,
                    type,
                    total: count,
                    current: 0,
                    status: "Starting...",
                    completed: false
                });
                pollProgress(response.taskId);
            } else {
                toast.success(response.message);
            }
        } catch (error: any) {
            toast.error(error.message || `Failed to trigger ${type}`);
        }
    };

    const pollProgress = async (taskId: string) => {
        const interval = setInterval(async () => {
            try {
                const progress = await getAutomationStatus(taskId);
                setActiveTask(prev => prev ? { ...prev, ...progress } : null);

                if (progress.completed) {
                    clearInterval(interval);
                    if (progress.error) {
                        toast.error(`Automation failed: ${progress.error}`);
                        // Keep modal open so user can see the error status
                    } else {
                        setTimeout(() => setActiveTask(null), 3000); // Close modal after 3s only on success
                        toast.success("AI Automation completed successfully!");
                    }
                }
            } catch (error) {
                console.error("Polling error:", error);
                clearInterval(interval);
                setActiveTask(null);
            }
        }, 1500);
    };

    const testConnection = async () => {
        const loadingToastId = toast.loading("Testing AI connection...");
        try {
            const response = await testAiConnection();
            if (response.raw_response) {
                toast.success("Connection successful!", { id: loadingToastId });
            } else {
                toast.error("Invalid response from AI", { id: loadingToastId });
            }
        } catch (error: any) {
            toast.error(error.message || "Connection failed", { id: loadingToastId });
        }
    };

    return (
        <div className="p-6 space-y-8 max-w-7xl mx-auto min-h-screen">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/5 backdrop-blur-xl p-8 rounded-3xl border border-white/10 shadow-2xl overflow-hidden relative group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-32 -mt-32 group-hover:bg-blue-500/20 transition-all duration-500"></div>
                <div className="relative z-10">
                    <h1 className="text-4xl font-black text-white flex items-center gap-4 tracking-tighter">
                        <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-500/20">
                            <Cpu className="w-8 h-8 text-white animate-pulse" />
                        </div>
                        AI AUTOMATION
                    </h1>
                    <p className="text-gray-400 mt-2 font-medium">Manage Gemini API keys and content automation tasks</p>
                </div>
                <div className="flex gap-3 relative z-10">
                    <button
                        onClick={testConnection}
                        title="Test AI API Connection"
                        className="flex items-center gap-2 px-5 py-3 bg-white/5 hover:bg-white/10 text-white rounded-2xl border border-white/10 transition-all font-semibold"
                    >
                        <Zap className="w-4 h-4 text-yellow-400" />
                        Test API
                    </button>
                    <button
                        onClick={() => setIsAdding(!isAdding)}
                        title={isAdding ? "Cancel" : "Add New AI Key"}
                        className={`flex items-center gap-2 px-6 py-3 ${isAdding ? 'bg-red-600 hover:bg-red-500' : 'bg-blue-600 hover:bg-blue-500'} text-white rounded-2xl shadow-lg transition-all transform hover:scale-105 active:scale-95 font-bold`}
                    >
                        {isAdding ? <XCircle className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                        {isAdding ? "Cancel" : "Add New Key"}
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {isAdding && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="bg-white/10 backdrop-blur-2xl p-8 rounded-3xl border border-white/20 shadow-2xl relative overflow-hidden"
                    >
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
                        <form onSubmit={handleSave} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-gray-300 uppercase tracking-widest ml-1">Provider</label>
                                    <select
                                        value={formData.provider}
                                        title="Select AI Provider"
                                        onChange={(e) => setFormData({ ...formData, provider: e.target.value })}
                                        className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium appearance-none"
                                    >
                                        <option value="Gemini">Google Gemini</option>
                                        <option value="OpenRouter">OpenRouter (Multiple Models)</option>
                                        <option value="OpenAI" disabled>OpenAI (Coming Soon)</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-gray-300 uppercase tracking-widest ml-1">Task Assignment</label>
                                    <select
                                        value={formData.task_type}
                                        title="Select Task Type"
                                        onChange={(e) => setFormData({ ...formData, task_type: e.target.value as any })}
                                        className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium appearance-none"
                                    >
                                        <option value="BOTH">All Tasks (Articles & Tests)</option>
                                        <option value="ARTICLE">Articles Only</option>
                                        <option value="TEST">Mock Tests Only</option>
                                    </select>
                                </div>
                                <div className="md:col-span-2 space-y-2">
                                    <label className="text-sm font-bold text-gray-300 uppercase tracking-widest ml-1 flex items-center gap-2">
                                        <Key className="w-4 h-4" /> API Key
                                    </label>
                                    <input
                                        type="password"
                                        value={formData.api_key}
                                        onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
                                        placeholder="Enter your Gemini API key"
                                        className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium placeholder:text-gray-600"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end pt-4">
                                <button type="submit" className="flex items-center gap-2 px-8 py-4 bg-white text-black font-black rounded-2xl hover:bg-gray-200 transition-all shadow-xl">
                                    <Save className="w-5 h-5" />
                                    SAVE CONFIGURATION
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>


            <div className="mb-12"></div> {/* Spacer where the section was */}

            {/* Refined AI Generation Controls */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                {/* Article Generation Card */}
                <div className="bg-white/5 backdrop-blur-xl rounded-[2.5rem] border border-white/10 shadow-2xl overflow-hidden group">
                    <div className="p-8 space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-500/20">
                                    <FileText className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black text-white tracking-tight uppercase">Articles</h3>
                                    <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mt-0.5">Automated Content Creation</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 bg-black/40 p-1.5 rounded-2xl border border-white/5">
                                <button
                                    onClick={() => setArticleSettings({ ...articleSettings, mode: 'auto' })}
                                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${articleSettings.mode === 'auto' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
                                >
                                    Auto
                                </button>
                                <button
                                    onClick={() => setArticleSettings({ ...articleSettings, mode: 'manual' })}
                                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${articleSettings.mode === 'manual' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
                                >
                                    Manual
                                </button>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <AnimatePresence mode="wait">
                                {articleSettings.mode === 'manual' ? (
                                    <motion.div
                                        key="manual"
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="space-y-2 overflow-hidden"
                                    >
                                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Describe Topic</label>
                                        <textarea
                                            value={articleSettings.topic}
                                            onChange={(e) => setArticleSettings({ ...articleSettings, topic: e.target.value })}
                                            placeholder="Example: 'Latest breakthroughs in Quantum Cryptography' or 'The rise of AI-powered DevOps'..."
                                            className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium text-sm min-h-[100px]"
                                        />
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="auto"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="bg-blue-500/5 border border-blue-500/10 rounded-2xl p-5 text-gray-400 text-sm font-medium italic leading-relaxed"
                                    >
                                        AI will automatically select trending topics from configured categories (Tech, Hacking, Programming, etc.) and generate unique articles.
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div className="flex items-center justify-between gap-4 pt-2">
                                <div className="flex items-center gap-3">
                                    <div className="flex flex-col">
                                        <label htmlFor="article-count" className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 mb-1">Quantity</label>
                                        <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-xl p-1 w-fit">
                                            <input
                                                id="article-count"
                                                name="article-count"
                                                title="Number of articles to generate"
                                                type="number"
                                                min="1"
                                                max="10"
                                                value={articleCount}
                                                onChange={(e) => setArticleCount(Math.max(1, parseInt(e.target.value) || 1))}
                                                className="w-12 bg-transparent text-white text-center font-bold text-sm outline-none"
                                            />
                                            <span className="text-[10px] font-black text-gray-600 uppercase pr-2">pcs</span>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={() => triggerAutomation('articles')}
                                    className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-widest text-sm rounded-2xl shadow-xl shadow-blue-500/20 transition-all flex items-center gap-3 group/btn"
                                >
                                    <Zap className="w-5 h-5 group-hover/btn:animate-pulse" />
                                    Generate
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mock Test Generation Card */}
                <div className="bg-white/5 backdrop-blur-xl rounded-[2.5rem] border border-white/10 shadow-2xl overflow-hidden group">
                    <div className="p-8 space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-purple-600 rounded-2xl shadow-lg shadow-purple-500/20">
                                    <HelpCircle className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black text-white tracking-tight uppercase">Mock Tests</h3>
                                    <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mt-0.5">Exam Preparation Engine</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 bg-black/40 p-1.5 rounded-2xl border border-white/5">
                                <button
                                    onClick={() => setTestSettings({ ...testSettings, mode: 'auto' })}
                                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${testSettings.mode === 'auto' ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
                                >
                                    Auto
                                </button>
                                <button
                                    onClick={() => setTestSettings({ ...testSettings, mode: 'manual' })}
                                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${testSettings.mode === 'manual' ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
                                >
                                    Manual
                                </button>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <AnimatePresence mode="wait">
                                {testSettings.mode === 'manual' ? (
                                    <motion.div
                                        key="manual-test"
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="space-y-2 overflow-hidden"
                                    >
                                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Describe Topic</label>
                                        <textarea
                                            value={testSettings.topic}
                                            onChange={(e) => setTestSettings({ ...testSettings, topic: e.target.value })}
                                            placeholder="Example: 'React Hooks Advanced Patterns' or 'Kubernetes Orchestration Basics'..."
                                            className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:ring-2 focus:ring-purple-500 outline-none transition-all font-medium text-sm min-h-[100px]"
                                        />
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="auto-test"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="bg-purple-500/5 border border-purple-500/10 rounded-2xl p-5 text-gray-400 text-sm font-medium italic leading-relaxed"
                                    >
                                        AI will automatically design comprehensive 5-question mock tests across standard categories (Entrance, Programming, Skills).
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div className="flex items-center justify-between gap-4 pt-2">
                                <div className="flex items-center gap-3">
                                    <div className="flex flex-col">
                                        <label htmlFor="test-count" className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 mb-1">Quantity</label>
                                        <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-xl p-1 w-fit">
                                            <input
                                                id="test-count"
                                                name="test-count"
                                                title="Number of mock tests to generate"
                                                type="number"
                                                min="1"
                                                max="10"
                                                value={testCount}
                                                onChange={(e) => setTestCount(Math.max(1, parseInt(e.target.value) || 1))}
                                                className="w-12 bg-transparent text-white text-center font-bold text-sm outline-none"
                                            />
                                            <span className="text-[10px] font-black text-gray-600 uppercase pr-2">pcs</span>
                                        </div>
                                    </div>

                                    <div className="flex flex-col">
                                        <label htmlFor="test-question-count" className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 mb-1">Questions</label>
                                        <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-xl p-1 w-fit">
                                            <input
                                                id="test-question-count"
                                                name="test-question-count"
                                                title="Number of questions per test"
                                                type="number"
                                                min="1"
                                                max="100"
                                                value={testQuestionCount}
                                                onChange={(e) => setTestQuestionCount(Math.max(1, parseInt(e.target.value) || 1))}
                                                className="w-12 bg-transparent text-white text-center font-bold text-sm outline-none"
                                            />
                                            <span className="text-[10px] font-black text-gray-600 uppercase pr-2">items</span>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={() => triggerAutomation('tests')}
                                    className="px-8 py-4 bg-purple-600 hover:bg-purple-500 text-white font-black uppercase tracking-widest text-sm rounded-2xl shadow-xl shadow-purple-500/20 transition-all flex items-center gap-3 group/btn"
                                >
                                    <Zap className="w-5 h-5 group-hover/btn:animate-pulse" />
                                    Generate
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Keys List */}
            <div className="space-y-4">
                <h2 className="text-xl font-bold text-white uppercase tracking-[0.2em] ml-2 flex items-center gap-3">
                    <Key className="w-5 h-5 text-blue-500" />
                    Configured API Keys
                </h2>
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center p-20 bg-white/5 rounded-3xl border border-white/10 gap-4">
                        <RefreshCw className="w-10 h-10 text-blue-500 animate-spin" />
                        <p className="text-gray-500 font-bold uppercase tracking-widest text-sm">Loading Keys...</p>
                    </div>
                ) : configs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-20 bg-white/5 rounded-3xl border border-white/10 gap-6">
                        <div className="p-6 bg-white/5 rounded-full ring-1 ring-white/10">
                            <AlertCircle className="w-12 h-12 text-gray-600" />
                        </div>
                        <div className="text-center">
                            <p className="text-white text-xl font-black italic uppercase">No API Keys Configured</p>
                            <p className="text-gray-500 font-medium">Add a Gemini key to start automating content</p>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {configs.map((config) => (
                            <motion.div
                                key={config.id}
                                layout
                                className={`bg-white/5 backdrop-blur-xl p-6 rounded-3xl border ${config.is_active ? 'border-white/10' : 'border-red-500/20 grayscale'} flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all hover:bg-white/10 group`}
                            >
                                <div className="flex items-center gap-5">
                                    <div className={`p-4 rounded-2xl ${config.is_active ? 'bg-blue-600 shadow-lg shadow-blue-500/30' : 'bg-gray-800'}`}>
                                        <Key className="w-6 h-6 text-white" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-3">
                                            <h3 className="text-xl font-black text-white tracking-tight">{config.provider} Key</h3>
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${config.task_type === 'BOTH' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' :
                                                config.task_type === 'ARTICLE' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                                                    'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                                                }`}>
                                                {config.task_type}
                                            </span>
                                        </div>
                                        <p className="text-gray-500 font-mono text-sm mt-1 bg-black/30 px-3 py-1 rounded-lg inline-block border border-white/5 tracking-wider">
                                            {config.api_key.substring(0, 10)}****************{config.api_key.slice(-4)}
                                        </p>
                                        <div className="mt-2 text-[10px] font-bold text-gray-600 flex items-center gap-4">
                                            <span className="flex items-center gap-1">
                                                <Plus className="w-3 h-3" /> CREATED: {config.created_at ? new Date(config.created_at).toLocaleDateString() : 'N/A'}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <RefreshCw className="w-3 h-3" /> LAST USED: {config.last_used_at ? new Date(config.last_used_at).toLocaleString() : 'Never'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => toggleStatus(config)}
                                        title={config.is_active ? "Deactivate Key" : "Activate Key"}
                                        className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-bold transition-all ${config.is_active
                                            ? 'bg-green-500/10 text-green-500 border border-green-500/30 hover:bg-green-500 hover:text-white'
                                            : 'bg-red-500/10 text-red-500 border border-red-500/30 hover:bg-red-500 hover:text-white'
                                            }`}
                                    >
                                        {config.is_active ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                                        {config.is_active ? "ACTIVE" : "INACTIVE"}
                                    </button>
                                    <button
                                        onClick={() => handleDelete(config.id!)}
                                        title="Delete AI Configuration"
                                        className="p-4 bg-red-500/10 text-red-500 rounded-2xl hover:bg-red-600 hover:text-white transition-all border border-red-500/20 shadow-lg shadow-red-500/10"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
            {/* Progress Modal */}
            <AnimatePresence>
                {activeTask && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="w-full max-w-lg bg-gradient-to-b from-gray-900 to-black border border-white/10 rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden"
                        >
                            {/* Animated Background Orbs */}
                            <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
                            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-700"></div>

                            <div className="relative z-10 text-center space-y-8">
                                <div className="inline-flex p-5 rounded-3xl bg-white/5 border border-white/10 shadow-inner">
                                    <Cpu className="w-12 h-12 text-blue-500 animate-pulse" />
                                </div>

                                <div className="space-y-2">
                                    <h2 className="text-3xl font-black text-white uppercase tracking-tighter">
                                        Generating {activeTask.type}
                                    </h2>
                                    <p className="text-gray-400 font-medium">
                                        {activeTask.status}
                                    </p>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between text-xs font-black uppercase tracking-widest text-gray-500 px-1">
                                        <span>Progress</span>
                                        <span>{activeTask.current} / {activeTask.total}</span>
                                    </div>
                                    <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 p-1">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${(activeTask.current / activeTask.total) * 100}%` }}
                                            className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 rounded-full shadow-[0_0_20px_rgba(59,130,246,0.5)]"
                                        />
                                    </div>
                                </div>

                                <div className="pt-4">
                                    {activeTask.completed ? (
                                        <div className="space-y-4">
                                            <motion.div
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className={`flex items-center justify-center gap-3 font-black uppercase tracking-widest text-sm py-4 rounded-2xl border ${activeTask.error
                                                    ? 'bg-red-500/10 text-red-500 border-red-500/20'
                                                    : 'bg-green-500/10 text-green-400 border-green-500/20'
                                                    }`}
                                            >
                                                {activeTask.error ? <XCircle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
                                                {activeTask.error ? 'Generation Failed' : 'Process Complete!'}
                                            </motion.div>

                                            {activeTask.error && (
                                                <div className="flex flex-col gap-3">
                                                    <p className="text-red-400/80 text-xs font-medium bg-red-500/5 p-4 rounded-xl border border-red-500/10 leading-relaxed">
                                                        {activeTask.error.includes('429')
                                                            ? "Bhai, aapki Gemini API Quota khatam ho gayi hai (429 Error). Nayi API Key use karein."
                                                            : activeTask.error}
                                                    </p>
                                                    <div className="flex gap-3">
                                                        <button
                                                            onClick={() => setActiveTask(null)}
                                                            className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white font-black uppercase tracking-widest text-xs rounded-2xl border border-white/10 transition-all"
                                                        >
                                                            Close
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                setActiveTask(null);
                                                                window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
                                                            }}
                                                            className="flex-1 py-4 bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-widest text-xs rounded-2xl shadow-lg shadow-blue-500/20 transition-all"
                                                        >
                                                            Update Key
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-center gap-3 text-blue-400 text-sm font-bold animate-pulse">
                                            <RefreshCw className="w-4 h-4 animate-spin" />
                                            AI is thinking deeply...
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminAiAutomation;
