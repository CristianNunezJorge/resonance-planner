package com.resonanceplanner.roster;

import com.resonanceplanner.roster.RosterGoal.EchoGoal;

/** An echo of a character as it is saved: its levels, which the calculations read, and what the user wrote about it. */
public record EchoEntry(EchoGoal goal, EchoDetails details) {}
