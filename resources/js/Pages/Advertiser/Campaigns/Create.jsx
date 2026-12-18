import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { useForm, Link, Head } from '@inertiajs/react';
import { useState, useEffect } from 'react';

export default function Create({ auth, trialAvailable = false, canEnterReferralCode = false, isApproved = false }) {
    const [previews, setPreviews] = useState([]);

    const { data, setData, post, errors, processing } = useForm({
        title: '',
        description: '',
        category: '',
        platforms: [],
        min_followers: '',
        payout: '',
        target_shares: '',
        base_budget: 0,
        management_fee: 0,
        total_budget: 0,
        files: [],
        is_trial: false,
        referral_code: '',
    });

    const toggleTrial = () => {
        if (!data.is_trial) {
            setData((prev) => ({
                ...prev,
                is_trial: true,
                payout: 200,
                target_shares: 25,
                base_budget: 5000,
                management_fee: 0,
                total_budget: 0,
            }));
        } else {
            setData((prev) => ({
                ...prev,
                is_trial: false,
                payout: '',
                target_shares: '',
                base_budget: 0,
                management_fee: 0,
                total_budget: 0,
            }));
        }
    };

    const categories = [
       'Fashion & Beauty',
        'Technology & Gadgets',
        'Software & Apps',
        'Finance & Investments',
        'Food & Beverages',
        'Health & Wellness',
        'Education & Learning',
        'Real Estate & Housing',
        'Household & Living',
        'Entertainment & Media',
        'Sports & Gaming',
        'Transportation & Mobility',
        'Retail & E-commerce',
        'Politics & Governance',
        'NGOs & Social Impact',
        'Jobs, Careers & Gigs',
        'Events & Experiences',
        'Religion & Faith-Based',
        'Agriculture & Agribusiness'
    ];

    const followerRanges = [
        { label: '100', value: '100' },
        { label: '1k', value: '1000' },
        { label: '5k', value: '5000' },
        { label: '10k', value: '10000' },
        { label: '50k', value: '50000' },
        { label: '100k+', value: '100000' },
    ];

    useEffect(() => {
        if (data.is_trial) return;
        const payout = Number(data.payout) || 0;
        const shares = Number(data.target_shares) || 0;
        const baseCost = payout * shares;
        const fee = baseCost * 0.1;
        const total = baseCost + fee;

        setData((prevData) => ({
            ...prevData,
            base_budget: baseCost,
            management_fee: fee,
            total_budget: total
        }));
    }, [data.payout, data.target_shares, data.is_trial]);

    function handleImages(e) {
        const newlySelectedFiles = Array.from(e.target.files);
        setData('files', [...data.files, ...newlySelectedFiles]);
        const newPreviews = newlySelectedFiles.map((file) => ({
            url: URL.createObjectURL(file),
            isVideo: file.type.startsWith('video/'),
        }));
        setPreviews((prev) => [...prev, ...newPreviews]);
    }

    function removeImage(index) {
        const updatedFiles = data.files.filter((_, i) => i !== index);
        setData('files', updatedFiles);
        const updatedPreviews = previews.filter((_, i) => i !== index);
        setPreviews(updatedPreviews);
    }

    function submit(e) {
        e.preventDefault();
        post(route('campaigns.store'), {
            forceFormData: true,
            onSuccess: () => alert('Campaign Launched!'),
        });
    }

    return (
        <AuthenticatedLayout user={auth.user} header="Create Campaign">
            <Head title="Create Campaign" />

            <div className="max-w-4xl mx-auto pb-20 px-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                    <div>
                        <Link href={route('campaigns.index')} className="text-brand-600 font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-2 mb-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                            Cancel & Return
                        </Link>
                        <h1 className="text-4xl font-black text-gray-900 tracking-tight">Launch <span className="text-brand-600">Gig</span></h1>
                    </div>
                </div>

                {/* Unapproved advertisers can't post — the server rejects it too */}
                {!isApproved && (
                    <div className="mb-8 rounded-[2.5rem] bg-amber-50 border-2 border-amber-200 p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
                        <div className="text-5xl leading-none">⏳</div>
                        <div className="flex-1 text-center sm:text-left">
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-600 mb-1">Approval Pending</p>
                            <h2 className="text-xl font-black tracking-tight text-gray-900">Your advertiser account is awaiting approval</h2>
                            <p className="text-xs text-gray-600 font-medium mt-1">
                                {errors.approval || "You can post campaigns once an admin approves your account. We'll notify you as soon as it's approved."}
                            </p>
                        </div>
                    </div>
                )}

                {/* Free trial announcement — impossible to miss, no toggling required to discover it */}
                {isApproved && trialAvailable && !data.is_trial && (
                    <div className="mb-8 rounded-[2.5rem] bg-gradient-to-r from-brand-600 to-brand-700 p-6 sm:p-8 text-white shadow-2xl shadow-brand-600/30 flex flex-col sm:flex-row items-center gap-6">
                        <div className="text-5xl leading-none">🎁</div>
                        <div className="flex-1 text-center sm:text-left">
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/70 mb-1">First Campaign Perk</p>
                            <h2 className="text-xl font-black tracking-tight">Your first campaign is on us — completely free</h2>
                            <p className="text-xs text-white/80 font-medium mt-1">Up to 25 promoters, ₦200 payout each, zero platform fee. See real results before you fund your wallet.</p>
                        </div>
                        <button
                            type="button"
                            onClick={toggleTrial}
                            className="shrink-0 bg-white text-brand-700 hover:bg-brand-50 py-4 px-8 rounded-2xl font-black uppercase text-xs tracking-widest transition-all transform active:scale-95 shadow-xl"
                        >
                            Activate Free Trial
                        </button>
                    </div>
                )}

                {data.is_trial && (
                    <div className="mb-8 rounded-[2.5rem] bg-brand-50 border-2 border-brand-200 p-5 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <span className="text-2xl">🎁</span>
                            <p className="text-sm font-black text-brand-700">Free Trial activated — this campaign costs you ₦0.</p>
                        </div>
                        <button
                            type="button"
                            onClick={toggleTrial}
                            className="text-[10px] font-black uppercase tracking-widest text-brand-600 hover:text-brand-800 underline shrink-0"
                        >
                            Switch to paid campaign
                        </button>
                    </div>
                )}

                <form onSubmit={submit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">

                        {/* Basic Info & Category */}
                        <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border border-brand-50 shadow-sm space-y-8">
                            <div>
                                <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-2">Campaign Title</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Summer Sales Blast"
                                    className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-500 font-bold text-gray-700 placeholder:text-gray-300"
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                />
                                {errors.title && <p className="mt-2 text-xs text-brand-600 font-bold">{errors.title}</p>}
                            </div>

                            {/* CATEGORY SELECTION */}
                            {/* CATEGORY SELECTION - COMPACT SEARCHABLE VERSION */}
                            <div>
                                <label className="block text-[10px] font-black uppercase text-brand-600 tracking-widest mb-4">
                                    Campaign Category
                                </label>
                                <div className="relative group">
                                    <select
                                        value={data.category}
                                        onChange={(e) => setData('category', e.target.value)}
                                        className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-500 font-bold text-gray-700 appearance-none cursor-pointer"
                                    >
                                        <option value="" className="text-gray-300">Select Industry...</option>
                                        {categories.map((cat) => (
                                            <option key={cat} value={cat}>
                                                {cat}
                                            </option>
                                        ))}
                                    </select>

                                    {/* Custom Chevron for the Select Box */}
                                    <div className="absolute inset-y-0 right-0 flex items-center pr-6 pointer-events-none text-gray-400 group-hover:text-brand-500 transition-colors">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                </div>

                                {/* Quick-select chips for the 4 most popular categories */}
                                <div className="flex flex-wrap gap-2 mt-3">
                                    {['Entertainment & Media', 'Fashion & Beauty', 'Technology & Gadgets', 'Food & Beverages'].map((pop) => (
                                        <button
                                            key={pop}
                                            type="button"
                                            onClick={() => setData('category', pop)}
                                            className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-tight transition-all border ${
                                                data.category === pop
                                                ? 'bg-brand-600 border-brand-600 text-white'
                                                : 'bg-white border-gray-100 text-gray-400 hover:border-brand-200'
                                            }`}
                                        >
                                            {pop}
                                        </button>
                                    ))}
                                </div>
                                {errors.category && <p className="mt-2 text-xs text-brand-600 font-bold">{errors.category}</p>}
                            </div>

                            <div>
                                <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-2">Instructions for Promoters</label>
                                <textarea
                                    rows="4"
                                    placeholder="Tell promoters what to write and where to post..."
                                    className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-500 font-medium text-gray-700"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                />
                            </div>

                            {canEnterReferralCode && (
                                <div>
                                    <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-2">
                                        Referral Code <span className="normal-case font-bold text-gray-300">(optional)</span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Got referred by someone? Enter their code"
                                        className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-500 font-bold text-gray-700 placeholder:text-gray-300 placeholder:font-medium uppercase"
                                        value={data.referral_code}
                                        onChange={(e) => setData('referral_code', e.target.value)}
                                    />
                                    <p className="mt-2 text-[10px] text-gray-400 font-medium">
                                        One-time only — this permanently links your account to whoever referred you. You can't change it later.
                                    </p>
                                    {errors.referral_code && <p className="mt-2 text-xs text-brand-600 font-bold">{errors.referral_code}</p>}
                                </div>
                            )}
                        </div>

                        {/* Targeting Card */}
                        <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border border-brand-50 shadow-sm space-y-8">
                            <h3 className="text-sm font-black text-gray-900 uppercase tracking-tight">Targeting & Reach</h3>

                            <div>
                                <p className="text-[10px] font-black uppercase text-brand-600 tracking-widest mb-4">Select Platforms</p>
                                <div className="flex flex-wrap gap-2">
                                    {['Facebook', 'YouTube', 'Instagram', 'WhatsApp', 'TikTok', 'Twitter'].map((p) => {
                                        const id = p.toLowerCase();
                                        const isChecked = data.platforms.includes(id);
                                        return (
                                            <button
                                                key={id}
                                                type="button"
                                                onClick={() => {
                                                    const current = [...data.platforms];
                                                    setData('platforms', isChecked ? current.filter(x => x !== id) : [...current, id]);
                                                }}
                                                className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border-2 ${isChecked ? 'bg-brand-600 border-brand-600 text-white shadow-lg' : 'bg-white border-gray-100 text-gray-400 hover:border-brand-200'}`}
                                            >
                                                {p}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div>
                                <p className="text-[10px] font-black uppercase text-brand-600 tracking-widest mb-4">Minimum Follower Requirement</p>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                    {followerRanges.map((range) => (
                                        <button
                                            key={range.value}
                                            type="button"
                                            onClick={() => setData('min_followers', range.value)}
                                            className={`py-3 rounded-xl text-[10px] font-black uppercase transition-all border-2 ${data.min_followers === range.value ? 'bg-gray-900 border-gray-900 text-white' : 'bg-white border-gray-100 text-gray-400 hover:bg-brand-50'}`}
                                        >
                                            {range.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Visuals Card */}
                        <div className="bg-white p-6 rounded-[2.5rem] border-2 border-dashed border-brand-100">
                            <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-4 text-center">Campaign Creative Assets</label>
                            <input
                                type="file"
                                multiple
                                onChange={handleImages}
                                className="block w-full text-xs text-gray-400 file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:bg-gray-900 file:text-white file:text-[10px] file:font-black file:uppercase cursor-pointer"
                            />

                            {errors.files && (
                                <p className="mt-2 text-xs text-brand-600 font-bold">{errors.files}</p>
                            )}
                            {Object.keys(errors)
                                .filter((key) => key.startsWith('files.'))
                                .map((key) => (
                                    <p key={key} className="mt-2 text-xs text-brand-600 font-bold">{errors[key]}</p>
                                ))
                            }

                            {previews.length > 0 && (
                                <div className="grid grid-cols-3 sm:grid-cols-4 gap-4 mt-6">
                                    {previews.map((preview, index) => (
                                        <div key={index} className="relative aspect-square group">
                                            {preview.isVideo ? (
                                                <video
                                                    src={preview.url}
                                                    controls
                                                    muted
                                                    playsInline
                                                    preload="metadata"
                                                    className="w-full h-full object-cover rounded-2xl border border-gray-100 shadow-sm bg-black"
                                                />
                                            ) : (
                                                <img src={preview.url} className="w-full h-full object-cover rounded-2xl border border-gray-100 shadow-sm" />
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => removeImage(index)}
                                                className="absolute -top-2 -right-2 bg-brand-500 text-white rounded-full w-6 h-6 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform"
                                            >
                                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M6 18L18 6M6 6l12 12" /></svg>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Budget Summary */}
                    <div className="space-y-6">
                        <div className="bg-gray-900 rounded-[2.5rem] p-8 text-white shadow-2xl sticky top-8">
                            {/* Trial toggle — only rendered once eligibility is established via the banner above */}
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-xs font-black text-brand-500 uppercase tracking-[0.2em]">
                                    {data.is_trial ? 'Trial Campaign' : 'Budget Summary'}
                                </h3>
                                {isApproved && trialAvailable && (
                                    <button
                                        type="button"
                                        onClick={toggleTrial}
                                        title={data.is_trial ? 'Switch to paid campaign' : 'Use free trial'}
                                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${data.is_trial ? 'bg-brand-600' : 'bg-white/20'}`}
                                    >
                                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition-transform ${data.is_trial ? 'translate-x-6' : 'translate-x-1'}`} />
                                    </button>
                                )}
                            </div>

                            {data.is_trial ? (
                                <div className="space-y-6">
                                    {errors.is_trial && (
                                        <p className="text-xs text-red-400 font-bold bg-red-900/30 rounded-xl px-4 py-3">{errors.is_trial}</p>
                                    )}
                                    <p className="text-[10px] text-gray-400 leading-relaxed">
                                        Launch your first campaign for free. The platform covers the payouts so you can see results before funding your wallet.
                                    </p>
                                    <div className="space-y-3 pt-2">
                                        <div className="flex justify-between text-xs font-bold">
                                            <span className="text-gray-400">Max promoters</span>
                                            <span>25</span>
                                        </div>
                                        <div className="flex justify-between text-xs font-bold">
                                            <span className="text-gray-400">Payout per promoter</span>
                                            <span>₦200</span>
                                        </div>
                                        <div className="flex justify-between text-xs font-bold">
                                            <span className="text-gray-400">Platform fee</span>
                                            <span className="text-green-400">₦0</span>
                                        </div>
                                    </div>
                                    <div className="pt-6 border-t border-white/10">
                                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Your Cost</p>
                                        <p className="text-4xl font-black text-green-400 tracking-tighter">₦0</p>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={processing || !isApproved}
                                        className="w-full bg-brand-600 hover:bg-brand-700 py-5 rounded-2xl font-black uppercase text-xs tracking-widest transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-brand-900/20"
                                    >
                                        {!isApproved ? 'Awaiting Approval' : processing ? 'Processing...' : 'Launch Free Trial'}
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-[10px] font-black text-gray-500 uppercase mb-2 tracking-widest">Payout Per Share (₦)</label>
                                            <input
                                                type="number"
                                                className="w-full bg-white/5 border-white/10 rounded-xl py-3 px-4 text-xl font-black text-white focus:ring-brand-500"
                                                value={data.payout}
                                                onChange={(e) => setData('payout', e.target.value)}
                                            />
                                            {errors.payout && <p className="mt-1 text-xs text-red-400 font-bold">{errors.payout}</p>}
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-black text-gray-500 uppercase mb-2 tracking-widest">Target Share Count</label>
                                            <input
                                                type="number"
                                                className="w-full bg-white/5 border-white/10 rounded-xl py-3 px-4 text-xl font-black text-white focus:ring-brand-500"
                                                value={data.target_shares}
                                                onChange={(e) => setData('target_shares', e.target.value)}
                                            />
                                            {errors.target_shares && <p className="mt-1 text-xs text-red-400 font-bold">{errors.target_shares}</p>}
                                        </div>
                                    </div>

                                    <div className="pt-6 border-t border-white/10 space-y-3 text-xs font-bold">
                                        <div className="flex justify-between">
                                            <span className="text-gray-400">Net Spend</span>
                                            <span>₦{data.base_budget.toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-400">Platform Fee (10%)</span>
                                            <span className="text-brand-500">+₦{data.management_fee.toLocaleString()}</span>
                                        </div>
                                    </div>

                                    <div className="pt-6 border-t border-white/10">
                                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Total Budget</p>
                                        <p className="text-4xl font-black text-green-400 tracking-tighter">₦{data.total_budget.toLocaleString()}</p>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing || !isApproved}
                                        className="w-full bg-brand-600 hover:bg-brand-700 py-5 rounded-2xl font-black uppercase text-xs tracking-widest transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-brand-900/20"
                                    >
                                        {!isApproved ? 'Awaiting Approval' : processing ? 'Processing...' : 'Launch Campaign'}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
