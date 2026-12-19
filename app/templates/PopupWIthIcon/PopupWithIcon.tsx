import clsx from "clsx";
import type { FC } from "react";

import CustomPopup, {
  type CustomPopupProps,
} from "~/lib/organisms/CustomPopup/CustomPopup";

/** CustomPopup with a scrolling, padded body (the close button comes from CustomPopup). */
export const PopupWithIcon: FC<CustomPopupProps> = ({
  children,
  className,
  ...restProps
}) => (
  <CustomPopup
    {...restProps}
    className={clsx(
      "w-full relative bg-background h-full p-0 max-w-[664px]",
      className
    )}
  >
    <div className="w-full h-full overflow-y-auto p-8">{children}</div>
  </CustomPopup>
);
