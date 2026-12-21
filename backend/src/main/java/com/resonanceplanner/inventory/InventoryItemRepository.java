package com.resonanceplanner.inventory;

import java.util.List;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

/**
 * The inventory of a user. It extends the bare Repository on purpose: JpaRepository would bring findAll, findById and
 * deleteById, which take no user, and a later card could call them by mistake (D44). Every method here takes the user.
 */
public interface InventoryItemRepository extends Repository<InventoryItem, Long> {

    List<InventoryItem> findAllByUserIdOrderByMaterialIdAsc(Long userId);

    /**
     * Saves the quantity of a material, creating the row the first time, in one statement: with a check followed by an
     * insert, two requests for the same new material would both insert and one would hit the unique index.
     * The remainder of the tasks starts again from 0: the user has just counted what the game shows (D145).
     * Pending changes are written first, but the persistence context is not cleared: an InventoryItem that was already
     * read in the same transaction stays as it was, so read the inventory again in a new transaction after saving.
     */
    @Modifying(flushAutomatically = true)
    @Query(value = """
            insert into inventory_item (user_id, material_id, quantity)
            values (:userId, :materialId, :quantity)
            on conflict (user_id, material_id) do update set quantity = excluded.quantity, remainder_cents = 0
            """, nativeQuery = true)
    void saveQuantity(@Param("userId") Long userId, @Param("materialId") String materialId,
            @Param("quantity") int quantity);

    /**
     * Adds hundredths of a unit to a material, creating the row the first time, in one statement (D118): an addition
     * that arrives together with a correction of the same material never loses one of the two. The whole units go to
     * the quantity, which stops at {@code maxQuantity}, and what is left waits in the row for the next addition (D145).
     * Returns the units really added: {@code old} and {@code new} in RETURNING need PostgreSQL 18 (D143). It is not a
     * {@code @Modifying} query because it returns a value. Same note as {@link #saveQuantity} about the context.
     */
    @Query(value = """
            insert into inventory_item (user_id, material_id, quantity, remainder_cents)
            values (:userId, :materialId, least(:cents / 100, :maxQuantity), :cents % 100)
            on conflict (user_id, material_id) do update set
                quantity = least(inventory_item.quantity + (inventory_item.remainder_cents + :cents) / 100,
                    :maxQuantity),
                remainder_cents = (inventory_item.remainder_cents + :cents) % 100
            returning new.quantity - coalesce(old.quantity, 0)
            """, nativeQuery = true)
    int addCents(@Param("userId") Long userId, @Param("materialId") String materialId, @Param("cents") long cents,
            @Param("maxQuantity") int maxQuantity);
}
