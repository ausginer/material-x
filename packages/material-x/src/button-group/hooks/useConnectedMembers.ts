import type { ControlledElement } from '@ydinjs/core/element.js';
import type {
  GroupMemberActions,
  GroupMemberValues,
} from '../../button/hooks/useGroupMember.ts';
import type { Children } from '../../core/utils/useChildren.ts';
import {
  type ButtonGroupCore,
  useButtonGroupMembers,
} from '../ButtonGroupCore.ts';

/**
 * Finds a connected group's members in `slot`, and tells the first and the last
 * one without `hidden` that they are its ends. The ends read no style, so a
 * member that a page's style alone hides or shows doesn't move them.
 *
 * @param onUpdate - Runs after each read of the slot, once the ends are given.
 */
export function useConnectedMembers(
  host: ButtonGroupCore,
  slot: HTMLSlotElement,
  onUpdate: () => void,
): Children<GroupMemberValues, GroupMemberActions> {
  let last: ControlledElement | undefined;

  const markEnds = () => {
    const shown = members.get().filter((member) => !member.hidden);
    last = shown.at(-1);

    for (const member of members.get()) {
      members.giveTo(member, {
        first: member === shown[0],
        last: member === last,
      });
    }
  };

  // It observes the members alone, for the group's whole life, so a
  // member's `hidden` that changes while the group is out is heard.
  const observer = new MutationObserver(markEnds);

  const members = useButtonGroupMembers(host, slot, {
    update(current) {
      observer.disconnect();

      for (const member of current) {
        observer.observe(member, { attributeFilter: ['hidden'] });
      }

      markEnds();
      onUpdate();
    },
    // A member that joins after the last one gets its end in the task that
    // inserts it, so its first frame has its final corners. The read that
    // the join queues observes it and moves the tab stop.
    append(member) {
      if (!member.hidden) {
        if (last) {
          members.giveTo(last, { last: false });
        }

        members.giveTo(member, { first: !last, last: true });
        last = member;
      }
    },
  });

  return members;
}
