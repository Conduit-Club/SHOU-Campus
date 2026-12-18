import { community } from './community.js'
import { renovated } from './renovated.js'
import { athletics } from './athletics.js'
import { readingRooms } from './reading.js'
import { exhibit } from './exhibit.js'
import { seminars } from './seminars.js'
import { residence } from './residence.js'
import { commons } from './commons.js'
import { learning } from './learning.js'
import { auditoria } from './auditoria.js'
export const builders = {
  ...community,
  ...renovated,
  ...commons,
  ...residence,
  ...seminars,
  ...learning,
  ...exhibit,
  ...readingRooms,
  ...athletics,
  ...auditoria,
}
