package com.resonanceplanner.planning;

import com.resonanceplanner.catalog.FarmingSourceType;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

/**
 * The tasks of a user. It extends the bare Repository on purpose: JpaRepository would bring findAll, findById and
 * deleteById, which take no user, and a later card could call them by mistake (D44). Every query here takes the user.
 */
public interface PlannedTaskRepository extends Repository<PlannedTask, Long> {

    PlannedTask save(PlannedTask task);

    void delete(PlannedTask task);

    void deleteAll(Iterable<? extends PlannedTask> tasks);

    /** The tasks of a proposal, by day and then in the order of the plan, with their sources. */
    @EntityGraph(attributePaths = "farmingSource")
    List<PlannedTask> findAllByUserIdAndProposalIdOrderByTaskDateAscIdAsc(Long userId, Long proposalId);

    /** The tasks of the agent in the calendar from that day on, not done yet: a confirmed new plan replaces them (D22). */
    @Query("""
            select t from PlannedTask t
            where t.userId = :userId and t.origin = com.resonanceplanner.planning.TaskOrigin.AGENT
              and t.status = com.resonanceplanner.planning.TaskStatus.CONFIRMED and t.taskDate >= :from
            """)
    List<PlannedTask> findReplaceable(@Param("userId") Long userId, @Param("from") LocalDate from);

    Optional<PlannedTask> findByIdAndUserId(Long id, Long userId);

    long countByUserIdAndOrigin(Long userId, TaskOrigin origin);

    /** The tasks of a range with the given statuses, by day and then in order of creation, with their sources. */
    @EntityGraph(attributePaths = "farmingSource")
    @Query("""
            select t from PlannedTask t
            where t.userId = :userId and t.taskDate between :from and :to and t.status in :statuses
            order by t.taskDate, t.id
            """)
    List<PlannedTask> findInRange(@Param("userId") Long userId, @Param("from") LocalDate from,
            @Param("to") LocalDate to, @Param("statuses") Collection<TaskStatus> statuses);

    /** How many runs of some types of source the user has in tasks with that status on that day (D118, D152). */
    @Query("""
            select coalesce(sum(t.runs), 0L) from PlannedTask t
            where t.userId = :userId and t.taskDate = :day and t.status = :status and t.farmingSource.type in :types
            """)
    long sumRuns(@Param("userId") Long userId, @Param("day") LocalDate day, @Param("status") TaskStatus status,
            @Param("types") Collection<FarmingSourceType> types);
}
