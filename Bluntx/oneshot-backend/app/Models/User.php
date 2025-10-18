<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\SoftDeletes;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasFactory, Notifiable, HasApiTokens;

    protected $keyType = 'string';
    public $incrementing = false;

    protected static function boot()
    {
        parent::boot();
        
        static::creating(function ($model) {
            if (empty($model->id)) {
                $model->id = (string) \Illuminate\Support\Str::uuid();
            }
        });
    }

    protected $fillable = [
        'id',
        'phone',
        'nickname',
        'email',
        'password',
        'avatar',
        'skill_level',
        'is_test_account',
        'is_verified',
        'is_admin',
        'email_verified_at'
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'is_test_account' => 'boolean',
        'is_verified' => 'boolean',
        'is_admin' => 'boolean'
    ];

    // Relationships
    public function profile()
    {
        return $this->hasOne(UserProfile::class);
    }

    public function wallet()
    {
        return $this->hasOne(Wallet::class);
    }

    public function venues()
    {
        return $this->hasMany(Venue::class, 'owner_id');
    }

    public function tournaments()
    {
        return $this->belongsToMany(Tournament::class, 'tournament_participants');
    }

    public function matches()
    {
        return $this->hasMany(PoolMatch::class, 'challenger_id')
                    ->orWhere('opponent_id', $this->id);
    }

    public function challenges()
    {
        return $this->hasMany(Challenge::class, 'challenger_id')
                    ->orWhere('opponent_id', $this->id);
    }

    public function gameStats()
    {
        return $this->hasOne(UserGameStats::class);
    }

    public function transactions()
    {
        return $this->hasMany(Transaction::class);
    }

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    public function crewTournamentVotes()
    {
        return $this->hasMany(CrewTournamentVote::class);
    }

    public function managedTournaments()
    {
        return $this->hasMany(CrewTournament::class, 'venue_attendant_id')
                    ->orWhere('admin_id', $this->id);
    }

    public function trustRank()
    {
        return $this->hasOne(PlayerTrustRank::class);
    }

    public function challengeTemplates()
    {
        return $this->hasMany(ChallengeTemplate::class);
    }

    public function challengeFeedbacks()
    {
        return $this->hasMany(ChallengeFeedback::class, 'to_user_id');
    }

    public function feedPosts()
    {
        return $this->hasMany(FeedPost::class);
    }

    public function socialAccounts()
    {
        return $this->hasMany(SocialAccount::class);
    }

    public function wins()
    {
        return $this->hasMany(Win::class, 'winner_id');
    }

    public function losses()
    {
        return $this->hasMany(Win::class, 'opponent_id');
    }

    public function kycVerification()
    {
        return $this->hasOne(KYCVerification::class);
    }

    public function kycDocuments()
    {
        return $this->hasMany(KYCDocument::class);
    }

    public function fraudAlerts()
    {
        return $this->hasMany(FraudAlert::class);
    }

    public function resolvedFraudAlerts()
    {
        return $this->hasMany(FraudAlert::class, 'resolved_by');
    }

    public function reportedDisputes()
    {
        return $this->hasMany(Dispute::class, 'reporter_id');
    }

    public function reportedInDisputes()
    {
        return $this->hasMany(Dispute::class, 'reported_user_id');
    }

    public function assignedDisputes()
    {
        return $this->hasMany(Dispute::class, 'assigned_admin_id');
    }

    public function disputeEvidence()
    {
        return $this->hasMany(DisputeEvidence::class, 'uploaded_by');
    }

    public function notifications()
    {
        return $this->hasMany(Notification::class);
    }

    public function notificationSettings()
    {
        return $this->hasOne(NotificationSettings::class);
    }

    public function fcmTokens()
    {
        return $this->hasMany(FcmToken::class);
    }

    public function sponsorships()
    {
        return $this->hasMany(CrewSponsorship::class, 'sponsor_id');
    }
}


