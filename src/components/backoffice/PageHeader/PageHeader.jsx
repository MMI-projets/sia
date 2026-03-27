import headerStyles from "./PageHeader.module.css";
import {PlusIcon} from '@heroicons/react/24/solid'
import {HomeIcon} from '@heroicons/react/24/solid'

const PageHeader = ({title, description, btnAction = null, btnIconName = null}) => (
    <header className={headerStyles.backofficeHeader}>
        <div>
            <h1 className={headerStyles.backofficeContentTitle}>{title}</h1>
            <p className={headerStyles.backOfficeDescription}>{description}</p>
        </div>
        <div>
            {btnAction && btnIconName && (
            <button
                type='button'
                className={headerStyles.backofficeButton}
                onClick={btnAction}
                aria-label={btnIconName === 'home' ? 'Home action' : 'Create new'}
            >
                {btnIconName === 'home' && (
                    <HomeIcon className={headerStyles.backofficeButtonIcon} aria-hidden='true'/>
                )}
                {btnIconName === 'plus' && (
                    <PlusIcon className={headerStyles.backofficeButtonIcon} aria-hidden='true'/>
                )}
            </button>
            )}
        </div>
    </header>
);

export default PageHeader;