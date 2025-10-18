<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Tournament extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'description',
        'venue_id',
        'start_date',
        'end_date',
        'registration_deadline',
        'entry_fee',
        'prize_pool',
        'max_participants',
        'current_participants',
        'format',
        'status',
        'rules',
        'bracket_data',
        'winner_id',
        'runner_up_id',
        'third_place_id',
        'is_public',
        'created_by',
    ];

    protected $casts = [
        'start_date' => 'datetime',
        'end_date' => 'datetime',
        'registration_deadline' => 'datetime',
        'entry_fee' => 'decimal:2',
        'prize_pool' => 'decimal:2',
        'max_participants' => 'integer',
        'current_participants' => 'integer',
        'bracket_data' => 'array',
        'rules' => 'array',
        'is_public' => 'boolean',
    ];

    // Relationships
    public function venue()
    {
        return $this->belongsTo(Venue::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function winner()
    {
        return $this->belongsTo(User::class, 'winner_id');
    }

    public function runnerUp()
    {
        return $this->belongsTo(User::class, 'runner_up_id');
    }

    public function thirdPlace()
    {
        return $this->belongsTo(User::class, 'third_place_id');
    }

    public function participants()
    {
        return $this->belongsToMany(User::class, 'tournament_participants')
                    ->withPivot(['registration_date', 'status', 'seed'])
                    ->withTimestamps();
    }

    public function matches()
    {
        return $this->hasMany(PoolMatch::class);
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeUpcoming($query)
    {
        return $query->where('status', 'upcoming');
    }

    public function scopeCompleted($query)
    {
        return $query->where('status', 'completed');
    }

    public function scopePublic($query)
    {
        return $query->where('is_public', true);
    }

    public function scopeOpenForRegistration($query)
    {
        return $query->where('status', 'upcoming')
                    ->where('registration_deadline', '>', now())
                    ->whereRaw('current_participants < max_participants');
    }

    // Helper methods
    public function isOpenForRegistration()
    {
        return $this->status === 'upcoming' 
               && $this->registration_deadline > now() 
               && $this->current_participants < $this->max_participants;
    }

    public function canUserRegister($userId)
    {
        return $this->isOpenForRegistration() 
               && !$this->participants()->where('user_id', $userId)->exists();
    }

    public function getAvailableSlots()
    {
        return $this->max_participants - $this->current_participants;
    }
}
